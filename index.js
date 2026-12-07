require("dotenv").config();

const express = require("express");
const bodyParser = require("body-parser");
const nodemailer = require("nodemailer");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();


/* =====================================
   CONFIGURATION
===================================== */

const PORT =
  process.env.PORT || 9000;

const MAX_FILE_SIZE =
  5 * 1024 * 1024; // 5 MB


/* =====================================
   MIDDLEWARE
===================================== */

app.use(
  bodyParser.urlencoded({
    extended: true
  })
);

app.use(express.json());

app.use(
  express.static(
    path.join(
      __dirname,
      "views"
    )
  )
);

app.use(cors());


/* =====================================
   UPLOAD DIRECTORY
===================================== */

const uploadDirectory =
  path.join(
    __dirname,
    "uploads"
  );


if (
  !fs.existsSync(
    uploadDirectory
  )
) {

  fs.mkdirSync(
    uploadDirectory,
    {
      recursive: true
    }
  );

}


/* =====================================
   MULTER STORAGE
===================================== */

const storage =
  multer.diskStorage({

    destination:
      function (
        req,
        file,
        cb
      ) {

        cb(
          null,
          uploadDirectory
        );

      },


    filename:
      function (
        req,
        file,
        cb
      ) {

        const safeName =
          file.originalname
            .replace(
              /[^a-zA-Z0-9._-]/g,
              "_"
            );


        cb(
          null,
          Date.now() +
          "-" +
          safeName
        );

      }

  });


/* =====================================
   ALLOWED FILES
===================================== */

const allowedExtensions = [

  ".pdf",
  ".doc",
  ".docx"

];


const allowedMimeTypes = [

  "application/pdf",

  "application/msword",

  "application/vnd.openxmlformats-officedocument.wordprocessingml.document"

];


/* =====================================
   FILE FILTER
===================================== */

const fileFilter =
  function (
    req,
    file,
    cb
  ) {

    const extension =
      path.extname(
        file.originalname
      ).toLowerCase();


    if (
      !allowedExtensions
        .includes(extension)
    ) {

      return cb(
        new Error(
          "Only PDF, DOC and DOCX files are allowed."
        )
      );

    }


    if (
      file.mimetype &&
      !allowedMimeTypes
        .includes(file.mimetype)
    ) {

      return cb(
        new Error(
          "Invalid file type."
        )
      );

    }


    cb(
      null,
      true
    );

  };


/* =====================================
   MULTER
===================================== */

const upload =
  multer({

    storage:
      storage,

    limits: {

      fileSize:
        MAX_FILE_SIZE,

      files: 1

    },

    fileFilter:
      fileFilter

  });


/* =====================================
   NODEMAILER
===================================== */

const transporter =
  nodemailer.createTransport({

    service: "outlook",

    auth: {

      user:
        process.env.EMAIL_USER,

      pass:
        process.env.EMAIL_PASS

    }

  });


/* =====================================
   CLEAN INPUT
===================================== */

function cleanInput(value) {

  if (
    typeof value !==
    "string"
  ) {

    return "";

  }


  return value.trim();

}


/* =====================================
   ESCAPE HTML
===================================== */

function escapeHtml(value) {

  return String(
    value || ""
  )

    .replace(
      /&/g,
      "&amp;"
    )

    .replace(
      /</g,
      "&lt;"
    )

    .replace(
      />/g,
      "&gt;"
    )

    .replace(
      /"/g,
      "&quot;"
    )

    .replace(
      /'/g,
      "&#039;"
    );

}


/* =====================================
   VALIDATE NAME
===================================== */

function validateName(value) {

  return /^[A-Za-z\s.'-]+$/
    .test(value);

}


/* =====================================
   VALIDATE EMAIL
===================================== */

function validateEmail(value) {

  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
    .test(value);

}


/* =====================================
   VALIDATE MOBILE
===================================== */

function validateMobile(value) {

  return /^[6-9]\d{9}$/
    .test(value);

}


/* =====================================
   VALIDATE EXPERIENCE
===================================== */

function validateExperience(value) {

  return /^[A-Za-z0-9\s.+-]+$/
    .test(value);

}


/* =====================================
   HOME
===================================== */

app.get(
  "/",
  function (
    req,
    res
  ) {

    res.sendFile(
      path.join(
        __dirname,
        "views",
        "index.html"
      )
    );

  }
);


/* =====================================
   SEND EMAIL
===================================== */

app.post(
  "/send-email",
  upload.single("file"),

  async function (
    req,
    res
  ) {

    let uploadedFile =
      null;


    try {

      /* =================================
         GET VALUES
      ================================= */

      const fullname =
        cleanInput(
          req.body.fullname
        );


      const email =
        cleanInput(
          req.body.email
        );


      const mobile =
        cleanInput(
          req.body.mobile
        );


      const experience =
        cleanInput(
          req.body.experience
        );


      uploadedFile =
        req.file;


      /* =================================
         FULL NAME VALIDATION
      ================================= */

      if (!fullname) {

        return res.status(400).json({

          success: false,

          message:
            "Full name is required."

        });

      }


      if (
        fullname.length < 2
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Full name must contain at least 2 characters."

        });

      }


      if (
        fullname.length > 100
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Full name cannot exceed 100 characters."

        });

      }


      if (
        !validateName(fullname)
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Full name can contain letters only."

        });

      }


      /* =================================
         EMAIL VALIDATION
      ================================= */

      if (!email) {

        return res.status(400).json({

          success: false,

          message:
            "Email address is required."

        });

      }


      if (
        email.length > 100
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Email address is too long."

        });

      }


      if (
        !validateEmail(email)
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Please enter a valid email address."

        });

      }


      /* =================================
         MOBILE VALIDATION
      ================================= */

      if (!mobile) {

        return res.status(400).json({

          success: false,

          message:
            "Mobile number is required."

        });

      }


      if (
        !validateMobile(mobile)
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Please enter a valid 10-digit Indian mobile number."

        });

      }


      /* =================================
         EXPERIENCE VALIDATION
      ================================= */

      if (!experience) {

        return res.status(400).json({

          success: false,

          message:
            "Experience is required."

        });

      }


      if (
        experience.length > 50
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Experience cannot exceed 50 characters."

        });

      }


      if (
        !validateExperience(
          experience
        )
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Please enter a valid experience."

        });

      }


      /* =================================
         RESUME VALIDATION
      ================================= */

      if (!uploadedFile) {

        return res.status(400).json({

          success: false,

          message:
            "Please upload your resume."

        });

      }


      /* =================================
         EMAIL HTML
      ================================= */

      const emailHtml = `

                <div style="
                    font-family: Arial, sans-serif;
                    max-width: 800px;
                    margin: auto;
                    padding: 20px;
                    border: 1px solid #e0e0e0;
                    background-color: #f9f9f9;
                ">


                    <h2 style="
                        font-size: 18px;
                        text-align: left;
                        color: #425B76;
                        margin-bottom: 10px;
                    ">

                        Job Application Received:
                        Scalable Systems | Career

                    </h2>


                    <hr style="
                        border: none;
                        border-top: 2px solid #e0e0e0;
                        margin: 15px 0;
                    ">


                    <!-- Full Name -->

                    <p style="
                        font-size: 15px;
                        color: #425B76;
                        margin: 8px 0;
                    ">

                        <strong>
                            Full Name:
                        </strong>

                        <span style="color:#333;">

                            ${escapeHtml(
        fullname
      )}

                        </span>

                    </p>


                    <!-- Email -->

                    <p style="
                        font-size: 15px;
                        color: #425B76;
                        margin: 8px 0;
                    ">

                        <strong>
                            Email:
                        </strong>

                        <span style="color:#333;">

                            ${escapeHtml(
        email
      )}

                        </span>

                    </p>


                    <!-- Mobile -->

                    <p style="
                        font-size: 15px;
                        color: #425B76;
                        margin: 8px 0;
                    ">

                        <strong>
                            Mobile:
                        </strong>

                        <span style="color:#333;">

                            ${escapeHtml(
        mobile
      )}

                        </span>

                    </p>


                    <!-- Experience -->

                    <p style="
                        font-size: 15px;
                        color: #425B76;
                        margin: 8px 0;
                    ">

                        <strong>
                            Experience:
                        </strong>

                        <span style="color:#333;">

                            ${escapeHtml(
        experience
      )}

                        </span>

                    </p>


                    <!-- Resume -->

                    <p style="
                        font-size: 15px;
                        color: #425B76;
                        margin: 8px 0;
                    ">

                        <strong>
                            Resume:
                        </strong>

                        <span style="color:#333;">

                            ${escapeHtml(
        uploadedFile.originalname
      )}

                        </span>

                    </p>


                    <hr style="
                        border: none;
                        border-top: 2px solid #e0e0e0;
                        margin: 20px 0;
                    ">


                    <p style="
                        text-align: center;
                        color: #999;
                        font-size: 12px;
                    ">

                        This email was automatically generated.
                        Please do not reply.

                    </p>


                </div>

            `;


      /* =================================
         MAIL OPTIONS
      ================================= */

      const mailOptions = {

        from:
          `"Scalable Systems" <${process.env.EMAIL_USER}>`,

        to:
          "amiya@scalable-systems.com,prakash@scalable-systems.com, mohini.meher@scalable-systems.com",

        replyTo:
          email,

        subject:
          "Candidate Application - Scalable Systems",

        html:
          emailHtml,

        attachments: [

          {

            filename:
              uploadedFile.originalname,

            path:
              uploadedFile.path

          }

        ]

      };


      /* =================================
         SEND EMAIL
      ================================= */

      const info =
        await transporter.sendMail(
          mailOptions
        );


      console.log(
        "Email sent successfully:",
        info.response
      );


      /* =================================
         DELETE TEMP FILE
      ================================= */

      if (
        uploadedFile.path &&
        fs.existsSync(
          uploadedFile.path
        )
      ) {

        fs.unlink(
          uploadedFile.path,
          function (error) {

            if (error) {

              console.error(
                "File delete error:",
                error
              );

            }

          }
        );

      }


      /* =================================
         SUCCESS RESPONSE
      ================================= */

      return res.status(200).json({

        success: true,

        message:
          "Resume uploaded and email sent successfully."

      });


    }

    catch (error) {

      console.error(
        "Application Error:",
        error
      );


      /* =================================
         CLEANUP FILE
      ================================= */

      if (
        uploadedFile &&
        uploadedFile.path &&
        fs.existsSync(
          uploadedFile.path
        )
      ) {

        fs.unlink(
          uploadedFile.path,
          function (
            deleteError
          ) {

            if (
              deleteError
            ) {

              console.error(
                "Cleanup error:",
                deleteError
              );

            }

          }
        );

      }


      /* =================================
         FILE SIZE
      ================================= */

      if (
        error.code ===
        "LIMIT_FILE_SIZE"
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Resume file size must not exceed 5 MB."

        });

      }


      /* =================================
         FILE COUNT
      ================================= */

      if (
        error.code ===
        "LIMIT_FILE_COUNT"
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Only one resume file can be uploaded."

        });

      }


      /* =================================
         GENERAL ERROR
      ================================= */

      return res.status(500).json({

        success: false,

        message:
          error.message ||
          "Unable to submit the application. Please try again."

      });

    }

  }
);


/* =====================================
   GLOBAL ERROR HANDLER
===================================== */

app.use(
  function (
    error,
    req,
    res,
    next
  ) {

    console.error(
      "Global Error:",
      error
    );


    if (
      error instanceof
      multer.MulterError
    ) {

      if (
        error.code ===
        "LIMIT_FILE_SIZE"
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Resume file size must not exceed 5 MB."

        });

      }


      return res.status(400).json({

        success: false,

        message:
          error.message

      });

    }


    if (error.message) {

      return res.status(400).json({

        success: false,

        message:
          error.message

      });

    }


    return res.status(500).json({

      success: false,

      message:
        "Something went wrong."

    });

  }
);


/* =====================================
   START SERVER
===================================== */

app.listen(
  PORT,
  function () {

    console.log(
      `Server running on port ${PORT}`
    );

  }
);