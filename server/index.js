
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import nodemailer from "nodemailer";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();

// Render terminates TLS and forwards the original client address via headers.
app.set("trust proxy", 1);

// ==========================================
// CONFIGURATION
// ==========================================

const PORT = Number(process.env.PORT) || 5000;

const TO_EMAIL =
  process.env.TO_EMAIL || "ddeepzz000@gmail.com";

const NODE_ENV = process.env.NODE_ENV || "development";

const hasExplicitClientOrigin = Boolean(
  process.env.CLIENT_ORIGIN?.trim()
);

const allowedOrigins = (
  hasExplicitClientOrigin
    ? process.env.CLIENT_ORIGIN
    : NODE_ENV === "production"
      ? ""
      : "http://localhost:5173"
)
  .split(",")
  .map(origin => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const apiOrigins = (
  process.env.API_ORIGIN || ""
)
  .split(",")
  .map(origin => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.disable("x-powered-by");

// ==========================================
// HELPER FUNCTIONS
// ==========================================

const clean = (value, max = 2000) =>
  typeof value === "string"
    ? value.trim().slice(0, max)
    : "";

const escapeHtml = value =>
  String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));

const allowedServices = [
  "AI Automation",
  "AI Agents",
  "Chatbots",
  "Web Development",
  "QMS",
  "Production Planning",
  "Not sure yet"
];

const BLUE = "#2563eb";
const DARK_BLUE = "#102a56";
const LIGHT_BLUE = "#eff6ff";

// ==========================================
// SECURITY HEADERS
// ==========================================

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),

        "style-src": [
          "'self'",
          "'unsafe-inline'",
          "https://fonts.googleapis.com"
        ],

        "font-src": [
          "'self'",
          "https://fonts.gstatic.com",
          "data:"
        ],

        "img-src": [
          "'self'",
          "data:",
          "https:"
        ],

        "connect-src": [
          "'self'",
          ...apiOrigins
        ]
      }
    }
  })
);

// ==========================================
// CORS CONFIGURATION
// ==========================================

app.use(
  cors({
    origin(origin, callback) {
      const normalized = origin?.replace(/\/+$/, "");

      if (
        !origin ||
        (
          NODE_ENV === "production" &&
          !hasExplicitClientOrigin
        ) ||
        allowedOrigins.includes(normalized)
      ) {
        return callback(null, true);
      }

      return callback(
        new Error("Origin is not allowed by CORS.")
      );
    },

    methods: ["GET", "POST", "OPTIONS"],

    allowedHeaders: [
      "Content-Type"
    ]
  })
);

// ==========================================
// REQUEST BODY
// ==========================================

app.use(
  express.json({
    limit: "20kb"
  })
);

// ==========================================
// RATE LIMITING
// ==========================================

const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 8,

  standardHeaders: "draft-7",

  legacyHeaders: false,

  message: {
    message:
      "Too many submissions. Please try again later."
  }
});

app.use("/api/contact", formLimiter);

// ==========================================
// FORM VALIDATION
// ==========================================

function validateForm(body) {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return "Invalid form submission.";
  }

  if (
    typeof body.name !== "string" ||
    typeof body.email !== "string" ||
    typeof body.message !== "string"
  ) {
    return "Please complete all required fields.";
  }

  if (
    body.name.length > 100 ||
    body.email.length > 180 ||
    body.message.length > 4000
  ) {
    return "One or more fields exceed the allowed length.";
  }

  for (const field of [
    ["company", 160],
    ["service", 120],
    ["budget", 100],
    ["type", 20]
  ]) {
    const [key, max] = field;

    if (
      body[key] !== undefined &&
      body[key] !== null &&
      (
        typeof body[key] !== "string" ||
        body[key].length > max
      )
    ) {
      return `Invalid ${key} field.`;
    }
  }

  const name = clean(body.name, 100);
  const email = clean(body.email, 180);
  const message = clean(body.message, 4000);

  if (!name || !email || !message) {
    return "Please complete all required fields.";
  }

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    /[\r\n]/.test(email)
  ) {
    return "Please enter a valid email address.";
  }

  if (
    body.type !== "service" &&
    body.type !== "support"
  ) {
    return "Invalid enquiry type.";
  }

  if (body.type === "service") {
    const service = clean(body.service, 120);

    if (!allowedServices.includes(service)) {
      return "Please select a valid service.";
    }
  }

  return null;
}

// ==========================================
// SMTP EMAIL CONFIGURATION
// ==========================================

function createTransporter() {
  const {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_USER,
    SMTP_PASS,
    SMTP_SECURE
  } = process.env;

  if (
    !SMTP_HOST ||
    !SMTP_PORT ||
    !SMTP_USER ||
    !SMTP_PASS
  ) {
    throw new Error(
      "Email configuration is incomplete."
    );
  }

  const port = Number(SMTP_PORT);

  if (
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  ) {
    throw new Error("Invalid SMTP port.");
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,

    port,

    secure:
      String(SMTP_SECURE).toLowerCase() === "true",

    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS
    },

    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000
  });
}

let transporter;

function getTransporter() {
  if (!transporter) {
    transporter = createTransporter();
  }

  return transporter;
}

// ==========================================
// EMAIL TEMPLATE
// BLUE & WHITE BRANDING
// ==========================================

function createEmailTemplate({
  type,
  name,
  email,
  company,
  service,
  budget,
  message
}) {
  const fields = [
    ["Name", name],
    ["Email", email],
    ["Company", company],
    ["Service", service],
    ["Budget", budget]
  ];

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width">
      <title>D Deepzz Enquiry</title>
    </head>

    <body style="
      margin:0;
      padding:30px 15px;
      background:${LIGHT_BLUE};
      font-family:Arial,sans-serif;
      color:${DARK_BLUE};
    ">

      <div style="
        max-width:650px;
        margin:auto;
        background:#ffffff;
        border-radius:14px;
        overflow:hidden;
        border:1px solid #dbeafe;
      ">

        <div style="
          padding:30px;
          background:${DARK_BLUE};
          color:#ffffff;
          border-bottom:4px solid ${BLUE};
        ">

          <h1 style="
            margin:0;
            font-size:26px;
            letter-spacing:1px;
            color:#ffffff;
          ">
            D Deepzz
          </h1>

          <p style="
            margin:10px 0 0;
            color:#bfdbfe;
            font-size:14px;
          ">
            Technology. Innovation. Solutions.
          </p>

        </div>

        <div style="padding:30px;">

          <h2 style="
            margin-top:0;
            color:${BLUE};
            font-size:21px;
          ">
            ${escapeHtml(type)}
          </h2>

          <p style="
            color:#64748b;
            font-size:14px;
            line-height:1.6;
          ">
            You have received a new enquiry
            through the D Deepzz website.
          </p>

          <table style="
            width:100%;
            border-collapse:collapse;
            margin-top:20px;
          ">

            ${fields.map(([label, value]) => `
              <tr>
                <td style="
                  padding:13px 10px;
                  border-bottom:1px solid #e2e8f0;
                  color:#64748b;
                  font-size:14px;
                  width:35%;
                ">
                  ${escapeHtml(label)}
                </td>

                <td style="
                  padding:13px 10px;
                  border-bottom:1px solid #e2e8f0;
                  color:${DARK_BLUE};
                  font-size:14px;
                  font-weight:600;
                  word-break:break-word;
                ">
                  ${escapeHtml(value)}
                </td>
              </tr>
            `).join("")}

          </table>

          <h3 style="
            margin-top:30px;
            color:${DARK_BLUE};
          ">
            Message
          </h3>

          <div style="
            background:${LIGHT_BLUE};
            border-left:4px solid ${BLUE};
            padding:20px;
            border-radius:8px;
            line-height:1.7;
            white-space:pre-wrap;
            font-size:14px;
            color:${DARK_BLUE};
          ">
            ${escapeHtml(message)}
          </div>

          <div style="
            margin-top:30px;
            padding-top:20px;
            border-top:1px solid #e2e8f0;
          ">

            <p style="
              font-size:13px;
              color:#64748b;
            ">
              Reply directly to this email to contact
              ${escapeHtml(name)}.
            </p>

          </div>

        </div>

        <div style="
          padding:18px;
          text-align:center;
          background:${LIGHT_BLUE};
          color:#64748b;
          font-size:12px;
        ">
          © ${new Date().getFullYear()} D Deepzz.
          All rights reserved.
        </div>

      </div>

    </body>
    </html>
  `;
}

// ==========================================
// CONTACT API
// ==========================================

app.post("/api/contact", async (req, res) => {
  const body = req.body;

  // Honeypot protection
  if (clean(body?.companyWebsite, 200)) {
    return res.json({
      message: "Your message has been received."
    });
  }

  // Validate request
  const validationError = validateForm(body);

  if (validationError) {
    return res.status(400).json({
      message: validationError
    });
  }

  // Sanitize fields
  const name = clean(body.name, 100);

  const email = clean(body.email, 180);

  const company =
    clean(body.company, 160) || "Not provided";

  const message = clean(body.message, 4000);

  const isSupport = body.type === "support";

  const type = isSupport
    ? "Customer Support"
    : "Service Request";

  const service = isSupport
    ? "Customer Support"
    : clean(body.service, 120);

  const budget = isSupport
    ? "Not applicable"
    : clean(body.budget, 100) || "Not provided";

  const subject = isSupport
    ? `D Deepzz Support Query - ${name}`
    : `D Deepzz Service Request - ${service} - ${name}`;

  // Plain-text email
  const text = `
D Deepzz Website Enquiry

Enquiry Type: ${type}
Name: ${name}
Email: ${email}
Company: ${company}
Service: ${service}
Budget: ${budget}

Message:
${message}

Reply directly to this email to contact the customer.
`;

  // HTML email
  const html = createEmailTemplate({
    type,
    name,
    email,
    company,
    service,
    budget,
    message
  });

  try {
    await getTransporter().sendMail({
      from: `"D Deepzz Website" <${process.env.SMTP_USER}>`,

      to: TO_EMAIL,

      replyTo: email,

      subject,

      text,

      html
    });

    return res.json({
      message: isSupport
        ? "Your support query has been sent successfully."
        : "Your service request has been sent successfully."
    });

  } catch (error) {
    console.error(
      "Email delivery error:",
      error.message
    );

    return res.status(500).json({
      message:
        "Unable to send your message right now. Please try again or email ddeepzz000@gmail.com directly."
    });
  }
});

// ==========================================
// API HEALTH CHECK
// ==========================================

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "D Deepzz API",
    environment: NODE_ENV
  });
});

// ==========================================
// PRODUCTION FRONTEND HOSTING
// ==========================================

if (NODE_ENV === "production") {
  const here = path.dirname(
    fileURLToPath(import.meta.url)
  );

  const distPath = path.resolve(
    here,
    "../dist"
  );

  app.use(
    express.static(distPath)
  );

  // React/Vite SPA fallback
  app.get("/{*splat}", (req, res, next) => {
    if (req.path.startsWith("/api/")) {
      return next();
    }

    res.sendFile(
      path.join(distPath, "index.html"),
      error => {
        if (error) next(error);
      }
    );
  });
}

// ==========================================
// 404 HANDLER
// ==========================================

app.use((req, res) => {
  res.status(404).json({
    message: "Requested resource not found."
  });
});

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (
    error instanceof SyntaxError &&
    "body" in error
  ) {
    return res.status(400).json({
      message: "Invalid JSON submission."
    });
  }

  if (
    error.message ===
    "Origin is not allowed by CORS."
  ) {
    return res.status(403).json({
      message: "Website origin is not allowed."
    });
  }

  console.error(
    "Server error:",
    error.message
  );

  return res.status(500).json({
    message: "An unexpected server error occurred."
  });
});

// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, () => {
  console.log(
    `D Deepzz server running on port ${PORT}`
  );

  console.log(
    `Environment: ${NODE_ENV}`
  );
});
