const express = require("express");
const {
  startInterview,
  getCurrentQuestion,
  submitAnswer,
  getScorecard,
  endInterview,
} = require("../controllers/interviewController");
const { authenticate }      = require("../middleware/authenticate");
const { interviewLimiter }  = require("../middleware/rateLimiter");

const router = express.Router();

// All interview routes require authentication
router.use(authenticate);
router.use(interviewLimiter);

router.post("/start",                        startInterview);
router.get("/:sessionId/current-question",   getCurrentQuestion);
router.post("/:sessionId/submit-answer",     submitAnswer);
router.get("/:sessionId/scorecard",          getScorecard);
router.post("/:sessionId/end",               endInterview);

module.exports = router;
