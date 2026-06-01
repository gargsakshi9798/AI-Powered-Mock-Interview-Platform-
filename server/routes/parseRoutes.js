const express = require("express");
const multer  = require("multer");
const { parseResume, parseJD, generateJD } = require("../controllers/parseController");
const { authenticate }         = require("../middleware/authenticate");
const { authLimiter }          = require("../middleware/rateLimiter");

const router = express.Router();

// Memory storage — buffer passed directly to Gemini as base64 (PDF) or UTF-8 (TXT)
const upload = multer({
  storage: multer.memoryStorage(),
  limits:  { fileSize: 5 * 1024 * 1024 }, // 5 MB max
  fileFilter(_req, file, cb) {
    const allowed = [
      "application/pdf",
      "text/plain",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    const ext = file.originalname.split(".").pop().toLowerCase();
    const allowedExt = ["pdf", "txt", "doc", "docx"];

    if (allowed.includes(file.mimetype) || allowedExt.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF, TXT, DOC, DOCX files are allowed."));
    }
  },
});

router.use(authenticate);
router.use(authLimiter);

// POST /api/parse/resume
// Accepts: multipart file upload (PDF/TXT/DOC) OR JSON body { text: "..." }
router.post("/resume", upload.single("file"), parseResume);

// POST /api/parse/jd
// Accepts: JSON body { text: "..." }
router.post("/jd", parseJD);

// POST /api/parse/generate-jd
// Accepts: JSON body { role: "..." }
router.post("/generate-jd", generateJD);

module.exports = router;
