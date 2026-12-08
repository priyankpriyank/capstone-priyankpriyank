/**
 * Security Headers & Safe Error Handling Middleware (Week 11 Hardening)
 * Covers:
 * - NFR 1.1: User-friendly error messages without exposing stack traces, SQL errors, or server paths
 * - NFR 2.2: XSS / clickjacking / MIME-sniffing browser protections (OWASP ZAP baseline)
 */

function securityHeaders(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Content-Security-Policy", "default-src 'self'");

  if (process.env.NODE_ENV === "production") {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }

  next();
}

function apiNotFoundHandler(req, res) {
  return res.status(404).json({
    success: false,
    message: "The requested API endpoint does not exist."
  });
}

// eslint-disable-next-line no-unused-vars
function globalErrorHandler(err, req, res, next) {
  // Handle malformed JSON request bodies cleanly
  if (err && err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload. Please check your request format."
    });
  }

  // Handle Multer upload errors cleanly
  if (err && err.name === "MulterError") {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Uploaded file is too large. Maximum size is 5MB per photo."
        : "Unable to process uploaded file. Please try again.";
    return res.status(400).json({
      success: false,
      message
    });
  }

  console.error("Unhandled server error:", err?.message || err);

  // Never expose stack traces, SQL details, or internal paths (NFR 1.1)
  return res.status(err?.statusCode || 500).json({
    success: false,
    message: "An unexpected error occurred. Please try again later."
  });
}

module.exports = {
  securityHeaders,
  apiNotFoundHandler,
  globalErrorHandler
};
