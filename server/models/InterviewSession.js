const mongoose = require("mongoose");

// ─── Sub-schemas ──────────────────────────────────────────────────────────────

const questionSchema = new mongoose.Schema(
  {
    questionIndex:  { type: Number, required: true },
    text:           { type: String, required: true },
    type:           { type: String, enum: ["Technical", "Conceptual", "Behavioral", "Scenario"], default: "Technical" },
    skill:          { type: String, default: "" },
    difficulty:     { type: String, enum: ["Easy", "Medium", "Hard"], default: "Medium" },
    hint:           { type: String, default: null },
    maxAllowedTime: { type: Number, required: true }, // seconds — set by backend
    questionStartTime: { type: Date, required: true }, // set by backend when question is served
    aiGenerated:    { type: Boolean, default: false },
  },
  { _id: false }
);

const answerSchema = new mongoose.Schema(
  {
    questionIndex:  { type: Number, required: true },
    answerText:     { type: String, default: "" },
    submittedAt:    { type: Date, default: Date.now },
    timeTakenSeconds: { type: Number, default: 0 },
    isTimeUp:       { type: Boolean, default: false },

    // Evaluation — calculated ONLY on backend, never accepted from frontend
    scores: {
      accuracy:       { type: Number, default: 0 }, // 0-30
      clarity:        { type: Number, default: 0 }, // 0-20
      depth:          { type: Number, default: 0 }, // 0-20
      relevance:      { type: Number, default: 0 }, // 0-20
      timeEfficiency: { type: Number, default: 0 }, // 0-10
      total:          { type: Number, default: 0 }, // 0-100
    },
    parameterScores: {
      accuracy:       { type: Number, default: 0 }, // 0-100 %
      clarity:        { type: Number, default: 0 },
      depth:          { type: Number, default: 0 },
      relevance:      { type: Number, default: 0 },
      timeEfficiency: { type: Number, default: 0 },
    },
    shortFeedback:    { type: String, default: "" },
    detailedFeedback: { type: String, default: null },
    aiEvaluated:      { type: Boolean, default: false },
  },
  { _id: false }
);

const reportSchema = new mongoose.Schema(
  {
    finalScore:    { type: Number, default: 0 },
    category:      { type: String, enum: ["Strong", "Average", "Needs Improvement"], default: "Needs Improvement" },
    parameterScores: {
      accuracy:       { type: Number, default: 0 },
      clarity:        { type: Number, default: 0 },
      depth:          { type: Number, default: 0 },
      relevance:      { type: Number, default: 0 },
      timeEfficiency: { type: Number, default: 0 },
    },
    skillBreakdown: {
      technical:      { type: Number, default: 0 },
      conceptual:     { type: Number, default: 0 },
      behavioral:     { type: Number, default: 0 },
      scenario:       { type: Number, default: 0 },
      timeManagement: { type: Number, default: 0 },
    },
    strengths:          [{ type: String }],
    weaknesses:         [{ type: String }],
    actionableFeedback: [{ type: String }],
    hiringReadiness:    { type: String, default: "" },
    overallFeedback:    { type: String, default: null },
    earlyTerminated:    { type: Boolean, default: false },
    aiGenerated:        { type: Boolean, default: false },
  },
  { _id: false }
);

// ─── Main session schema ──────────────────────────────────────────────────────

const interviewSessionSchema = new mongoose.Schema(
  {
    userId:      { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    userName:    { type: String, required: true },

    // Input data
    resumeText:  { type: String, required: true },
    jobDescription: { type: String, required: true },
    targetRole:  { type: String, default: "Software Engineer" },

    // Analysis (from textAnalyzer)
    analysis: {
      resumeSkills:   [String],
      jdSkills:       [String],
      matchedSkills:  [String],
      missingSkills:  [String],
      roleRelevance:  { type: Number, default: 50 },
    },

    // Session state — ALL controlled by backend
    status: {
      type:    String,
      enum:    ["NOT_STARTED", "IN_PROGRESS", "COMPLETED", "TERMINATED", "EXPIRED"],
      default: "NOT_STARTED",
      index:   true,
    },
    currentQuestionIndex: { type: Number, default: 0 },
    currentDifficulty:    { type: String, enum: ["Easy", "Medium", "Hard"], default: "Easy" },
    averageScore:         { type: Number, default: 0 },
    interviewerMood:      { type: String, default: "Neutral" },

    // Timing — controlled by backend
    startTime:  { type: Date, default: null },
    expiresAt:  { type: Date, default: null }, // session-level expiry
    endTime:    { type: Date, default: null },

    // Questions and answers
    questions: [questionSchema],
    answers:   [answerSchema],

    // Final report
    report: { type: reportSchema, default: null },
  },
  { timestamps: true }
);

// Ensure only one active session per user
interviewSessionSchema.index(
  { userId: 1, status: 1 },
  {
    unique: false, // not unique — but we enforce in controller
    partialFilterExpression: { status: { $in: ["NOT_STARTED", "IN_PROGRESS"] } },
  }
);

module.exports = mongoose.model("InterviewSession", interviewSessionSchema);
