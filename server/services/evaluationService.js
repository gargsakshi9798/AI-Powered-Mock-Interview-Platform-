/**
 * Evaluation Service — Gemini-powered answer evaluation.
 * Falls back to keyword-based scoring if Gemini is unavailable.
 */

const { askJSON } = require("../utils/gemini");

// ─── Fallback (keyword-based) ─────────────────────────────────────────────────
function countWords(answer = "") {
  return answer.trim().split(/\s+/).filter((w) => w.length > 2).length;
}

function includesAny(text = "", words = []) {
  const lower = text.toLowerCase();
  return words.some((w) => lower.includes(String(w).toLowerCase()));
}

function fallbackEvaluate({ answer, question, analysis, isTimeUp }) {
  if (!answer || answer.toLowerCase().includes("no answer submitted")) {
    return buildResult(0, 0, 0, 0, 0, "No answer was submitted within the given time.");
  }

  const wordCount = countWords(answer);
  let accuracy = 10, clarity = 10, depth = 10, relevance = 10;
  let timeEfficiency = isTimeUp ? 4 : 10;

  if (includesAny(answer, [question.skill])) accuracy += 12;
  if (includesAny(answer, ["definition", "means", "used", "helps"])) accuracy += 8;
  if (wordCount >= 20) clarity += 5;
  if (includesAny(answer, ["first", "then", "finally", "example"])) clarity += 5;
  if (wordCount >= 40) depth += 5;
  if (includesAny(answer, ["because", "approach", "step", "result", "impact"])) depth += 5;

  const relevantKeywords = [
    question.skill, ...analysis.jdSkills,
    "project", "debug", "team", "problem", "solution",
    "api", "database", "frontend", "backend", "user",
  ];
  if (includesAny(answer, relevantKeywords)) relevance += 10;

  accuracy       = Math.min(30, accuracy);
  clarity        = Math.min(20, clarity);
  depth          = Math.min(20, depth);
  relevance      = Math.min(20, relevance);
  timeEfficiency = Math.min(10, timeEfficiency);

  const total = accuracy + clarity + depth + relevance + timeEfficiency;
  const feedback =
    total >= 75 ? "Strong answer. Good clarity, relevance, and role connection." :
    total < 45  ? "Weak answer. Revise the concept and answer with a clear structure." :
    "Average answer. Add more structure, examples, and depth.";

  return buildResult(accuracy, clarity, depth, relevance, timeEfficiency, feedback);
}

function buildResult(accuracy, clarity, depth, relevance, timeEfficiency, shortFeedback) {
  const totalScore = accuracy + clarity + depth + relevance + timeEfficiency;
  return {
    criteria:        { accuracy, clarity, depth, relevance, timeEfficiency },
    parameterScores: {
      accuracy:       Math.round((accuracy       / 30) * 100),
      clarity:        Math.round((clarity        / 20) * 100),
      depth:          Math.round((depth          / 20) * 100),
      relevance:      Math.round((relevance      / 20) * 100),
      timeEfficiency: Math.round((timeEfficiency / 10) * 100),
    },
    totalScore,
    shortFeedback,
    aiEvaluated: false,
  };
}

// ─── Gemini evaluation ────────────────────────────────────────────────────────
async function geminiEvaluate({ answer, question, analysis, isTimeUp }) {
  if (!answer || answer.toLowerCase().includes("no answer submitted")) {
    return {
      criteria:        { accuracy: 0, clarity: 0, depth: 0, relevance: 0, timeEfficiency: 0 },
      parameterScores: { accuracy: 0, clarity: 0, depth: 0, relevance: 0, timeEfficiency: 0 },
      totalScore:      0,
      shortFeedback:   "No answer was submitted within the given time.",
      aiEvaluated:     true,
    };
  }

  const prompt = `
You are an expert technical interviewer evaluating a candidate's answer.

Interview context:
- Question: "${question.question}"
- Question type: ${question.type}
- Skill being tested: ${question.skill}
- Difficulty: ${question.difficulty}
- JD required skills: ${analysis.jdSkills.join(", ") || "general"}
- Candidate answered ${isTimeUp ? "AFTER time ran out" : "within time"}

Candidate's answer:
"${answer}"

Evaluate the answer on these 5 criteria and return ONLY valid JSON (no markdown):
{
  "accuracy": <0-30>,
  "clarity": <0-20>,
  "depth": <0-20>,
  "relevance": <0-20>,
  "timeEfficiency": <0-10>,
  "shortFeedback": "2-3 sentence specific feedback mentioning what was good and what to improve",
  "detailedFeedback": "4-5 sentence detailed feedback with specific suggestions"
}

Scoring guide:
- accuracy (0-30): Correctness of technical content
- clarity (0-20): How clearly and structurally the answer is presented
- depth (0-20): Depth of explanation, examples, real-world application
- relevance (0-20): How relevant the answer is to the JD and question
- timeEfficiency (0-10): ${isTimeUp ? "Give max 4 since time ran out" : "Give 8-10 if answered well within time"}

Be strict but fair. A perfect answer should score 85-95/100.
`.trim();

  const result = await askJSON(prompt);
  if (!result || result.accuracy === undefined) return null;

  const accuracy       = Math.min(30, Math.max(0, Number(result.accuracy)       || 0));
  const clarity        = Math.min(20, Math.max(0, Number(result.clarity)        || 0));
  const depth          = Math.min(20, Math.max(0, Number(result.depth)          || 0));
  const relevance      = Math.min(20, Math.max(0, Number(result.relevance)      || 0));
  const timeEfficiency = Math.min(10, Math.max(0, Number(result.timeEfficiency) || 0));
  const totalScore     = accuracy + clarity + depth + relevance + timeEfficiency;

  return {
    criteria:        { accuracy, clarity, depth, relevance, timeEfficiency },
    parameterScores: {
      accuracy:       Math.round((accuracy       / 30) * 100),
      clarity:        Math.round((clarity        / 20) * 100),
      depth:          Math.round((depth          / 20) * 100),
      relevance:      Math.round((relevance      / 20) * 100),
      timeEfficiency: Math.round((timeEfficiency / 10) * 100),
    },
    totalScore,
    shortFeedback:    result.shortFeedback    || "Evaluation complete.",
    detailedFeedback: result.detailedFeedback || null,
    aiEvaluated:      true,
  };
}

// ─── Public API ───────────────────────────────────────────────────────────────
async function evaluateAnswer(params) {
  const aiResult = await geminiEvaluate(params);
  if (aiResult) return aiResult;

  console.warn("[evaluationService] Gemini unavailable — using fallback evaluation.");
  return fallbackEvaluate(params);
}

function getNextDifficulty(currentDifficulty, score) {
  if (score >= 75) {
    if (currentDifficulty === "Easy")   return "Medium";
    if (currentDifficulty === "Medium") return "Hard";
    return "Hard";
  }
  if (score < 45) {
    if (currentDifficulty === "Hard")   return "Medium";
    if (currentDifficulty === "Medium") return "Easy";
    return "Easy";
  }
  return currentDifficulty;
}

function getInterviewerMood(score) {
  if (score >= 75) return "Impressed";
  if (score >= 45) return "Neutral";
  return "Strict";
}

module.exports = { evaluateAnswer, getNextDifficulty, getInterviewerMood };
