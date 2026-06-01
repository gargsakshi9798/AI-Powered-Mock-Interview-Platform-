/**
 * Question Service — Gemini-powered dynamic question generation.
 * Falls back to static question bank if Gemini is unavailable.
 */

const { askJSON } = require("../utils/gemini");

// ─── Static fallback bank ─────────────────────────────────────────────────────
const FALLBACK_BANK = {
  Easy: [
    { type: "Technical",   template: "Explain the basics of {skill} in simple words." },
    { type: "Conceptual",  template: "Why is {skill} important for this job role?" },
    { type: "Behavioral",  template: "Tell me about one project where you used your technical skills." },
  ],
  Medium: [
    { type: "Technical",   template: "How would you use {skill} to build a real-world feature for this role?" },
    { type: "Scenario",    template: "Suppose your code breaks before a deadline. How will you debug and manage time?" },
    { type: "Conceptual",  template: "Explain one common challenge faced while working with {skill}." },
  ],
  Hard: [
    { type: "Technical",   template: "Design a scalable feature using {skill}. Explain your complete approach." },
    { type: "Scenario",    template: "A production bug is affecting users. Explain your step-by-step action plan." },
    { type: "Behavioral",  template: "Tell me about a time when you received critical feedback and improved your work." },
  ],
};

const TIME_LIMITS = { Easy: 60, Medium: 90, Hard: 120 };

function getTimeLimit(difficulty) {
  return TIME_LIMITS[difficulty] || 60;
}

function getQuestionSkill(session) {
  const skills =
    session.analysis.matchedSkills.length > 0
      ? session.analysis.matchedSkills
      : session.analysis.jdSkills.length > 0
        ? session.analysis.jdSkills
        : ["problem solving"];
  return skills[session.currentQuestionIndex % skills.length];
}

function buildFallbackQuestion(session) {
  const difficulty   = session.currentDifficulty;
  const questionList = FALLBACK_BANK[difficulty] || FALLBACK_BANK.Easy;
  const selected     = questionList[session.currentQuestionIndex % questionList.length];
  const skill        = getQuestionSkill(session);

  return {
    id:         `q-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    question:   selected.template.replace("{skill}", skill),
    difficulty,
    type:       selected.type,
    skill,
    timeLimit:  getTimeLimit(difficulty),
    aiGenerated: false,
  };
}

/**
 * Generate a question using Gemini AI.
 * Returns null if Gemini fails — caller uses fallback.
 */
async function generateAIQuestion(session) {
  const difficulty = session.currentDifficulty;
  const skill      = getQuestionSkill(session);
  const qIndex     = session.currentQuestionIndex + 1;

  // Avoid repeating already-asked questions
  const askedQuestions = session.answers.map((a) => a.question.question).join("\n- ");

  const prompt = `
You are a professional technical interviewer conducting a mock interview.

Candidate profile:
- Matched skills: ${session.analysis.matchedSkills.join(", ") || "general"}
- JD required skills: ${session.analysis.jdSkills.join(", ") || "general"}
- Missing skills: ${session.analysis.missingSkills.join(", ") || "none"}
- Role relevance: ${session.analysis.roleRelevance}%

Current question: #${qIndex}
Difficulty level: ${difficulty}
Focus skill: ${skill}
Interviewer mood: ${session.interviewerMood || "Neutral"}

${askedQuestions ? `Already asked questions (DO NOT repeat):\n- ${askedQuestions}` : ""}

Generate ONE interview question. Return ONLY valid JSON (no markdown, no explanation):
{
  "question": "The full interview question text",
  "type": "Technical" | "Conceptual" | "Behavioral" | "Scenario",
  "skill": "${skill}",
  "difficulty": "${difficulty}",
  "timeLimit": ${getTimeLimit(difficulty)},
  "hint": "A brief hint for the candidate (1 sentence)"
}

Rules:
- Question must be specific to the skill and difficulty
- Hard questions should require design thinking or real-world problem solving
- Easy questions should test basic understanding
- Medium questions should test practical application
- Keep the question concise (1-3 sentences max)
`.trim();

  const result = await askJSON(prompt);

  if (!result || !result.question) return null;

  return {
    id:          `q-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    question:    result.question,
    difficulty:  result.difficulty  || difficulty,
    type:        result.type        || "Technical",
    skill:       result.skill       || skill,
    timeLimit:   result.timeLimit   || getTimeLimit(difficulty),
    hint:        result.hint        || null,
    aiGenerated: true,
  };
}

/**
 * Main export — tries Gemini first, falls back to static bank.
 * Sync wrapper kept for backward compatibility; returns a Promise.
 */
async function createQuestion(session) {
  const aiQuestion = await generateAIQuestion(session);
  if (aiQuestion) return aiQuestion;

  console.warn("[questionService] Gemini unavailable — using fallback question.");
  return buildFallbackQuestion(session);
}

module.exports = { createQuestion };
