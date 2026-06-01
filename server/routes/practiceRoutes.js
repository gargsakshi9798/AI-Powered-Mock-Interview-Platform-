const express = require("express");
const { generateQuestion, evaluatePracticeAnswer, generateMaterial } = require("../controllers/practiceController");
const { authenticate }     = require("../middleware/authenticate");
const { interviewLimiter } = require("../middleware/rateLimiter");

const router = express.Router();

router.use(authenticate);
router.use(interviewLimiter);

router.post("/question", generateQuestion);
router.post("/evaluate", evaluatePracticeAnswer);
router.post("/material", generateMaterial);

module.exports = router;
