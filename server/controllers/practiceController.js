/**
 * Practice Controller — Gemini-powered practice mode APIs.
 * All AI calls happen here. Frontend never touches Gemini directly.
 *
 * Routes:
 *   POST /api/practice/question   — generate a practice question
 *   POST /api/practice/evaluate   — evaluate a practice answer (supportive, not strict)
 *   POST /api/practice/material   — generate learning material for a topic
 */

const { askJSON } = require("../utils/gemini");

// ─── Fallbacks (used when Gemini is unavailable) ──────────────────────────────

const FALLBACK_QUESTIONS = {
  Easy:   "Explain the basics of {topic} in simple words with a real-world example.",
  Medium: "How would you use {topic} to solve a practical problem? Explain with an example.",
  Hard:   "Design a solution using {topic}. Walk through your approach, trade-offs, and edge cases.",
};

function fallbackQuestion(topic, difficulty) {
  return {
    question:   FALLBACK_QUESTIONS[difficulty].replace("{topic}", topic),
    type:       "Conceptual",
    topic,
    difficulty,
    hint:       `Try to explain ${topic} using: Definition → How it works → Example → Why it matters.`,
    sampleAnswer: [
      `Definition: ${topic} is a core concept used in software development.`,
      "Explanation: It helps solve specific problems efficiently.",
      "Example: In a real project, you would use it when...",
      "Conclusion: Understanding this concept is essential for interviews.",
    ],
    aiGenerated: false,
  };
}

function fallbackMaterial(topic) {
  return {
    shortNotes:     [`${topic} is a fundamental concept`, "Used widely in software development", "Has multiple real-world applications", "Important for technical interviews"],
    importantPoints:["Understand the core definition", "Know the common use cases", "Be ready with 2-3 examples", "Understand trade-offs"],
    exampleAnswer:  [`"${topic} is used when..."`, "Always start with a clear definition", "Support with a project example", "End with a confident conclusion"],
    commonMistakes: ["Giving vague definitions", "Not using examples", "Skipping edge cases", "Rushing without structure"],
    aiGenerated:    false,
  };
}

function fallbackFeedback(answer) {
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  const hasExample   = /example|instance|like|such as|e\.g\./i.test(answer);
  const hasStructure = /first|then|finally|because|therefore|also/i.test(answer);
  return {
    scores: {
      conceptUnderstanding: Math.min(10, 3 + Math.floor(words / 12)),
      answerStructure:      hasStructure ? 8 : 5,
      keywordUsage:         words > 20   ? 7 : 4,
      confidenceLevel:      words > 30   ? 8 : 5,
    },
    suggestion: hasExample
      ? "Good use of examples! Try adding a real project reference to make it stronger."
      : "Good start! Adding a concrete example will significantly improve your answer.",
    overallComment: "Keep practicing — you're on the right track!",
    aiGenerated: false,
  };
}

// ─── POST /api/practice/question ─────────────────────────────────────────────
async function generateQuestion(req, res, next) {
  try {
    const { topic = "JavaScript", difficulty = "Medium", previousQuestions = [] } = req.body;

    const avoidList = previousQuestions.slice(-5).join("; ");

    const prompt = `
You are a supportive technical interview coach generating a practice question.

Topic: ${topic}
Difficulty: ${difficulty}
Practice mode: This is for learning, not strict evaluation. Be encouraging.
${avoidList ? `Avoid repeating these recent questions: ${avoidList}` : ""}

Generate ONE practice question. Return ONLY valid JSON (no markdown):
{
  "question": "The full practice question text (1-2 sentences, clear and specific)",
  "type": "Technical" | "Conceptual" | "Behavioral" | "Scenario",
  "topic": "${topic}",
  "difficulty": "${difficulty}",
  "hint": "A helpful hint (1-2 sentences) that guides without giving away the answer",
  "sampleAnswer": [
    "Definition: ...",
    "Explanation: ...",
    "Example: ...",
    "Conclusion: ..."
  ]
}

Rules:
- Easy: test basic understanding and definitions
- Medium: test practical application and real-world usage
- Hard: test deep understanding, design thinking, and edge cases
- Hint should guide the candidate toward the right structure
- Sample answer should be interview-ready and well-structured
`.trim();

    const result = await askJSON(prompt);

    if (!result?.question) {
      return res.json({ success: true, ...fallbackQuestion(topic, difficulty) });
    }

    res.json({
      success:     true,
      question:    result.question,
      type:        result.type        || "Conceptual",
      topic:       result.topic       || topic,
      difficulty:  result.difficulty  || difficulty,
      hint:        result.hint        || `Think about ${topic} from definition → example → use case.`,
      sampleAnswer: Array.isArray(result.sampleAnswer) ? result.sampleAnswer : [result.sampleAnswer],
      aiGenerated: true,
    });
  } catch (err) {
    next(err);
  }
}

// ─── POST /api/practice/evaluate ─────────────────────────────────────────────
async function evaluatePracticeAnswer(req, res, next) {
  try {
    const { answer = "", question = "", topic = "General", difficulty = "Medium" } = req.body;

    if (!answer.trim()) {
      return res.json({
        success: true,
        scores: { conceptUnderstanding: 0, answerStructure: 0, keywordUsage: 0, confidenceLevel: 0 },
        suggestion: "Please write an answer before submitting.",
        overallComment: "No answer submitted.",
        aiGenerated: false,
      });
    }

    const prompt = `
You are a supportive interview coach evaluating a practice answer.
This is PRACTICE MODE — be encouraging, constructive, and helpful. Not strict.

Question: "${question}"
Topic: ${topic}
Difficulty: ${difficulty}
Candidate's answer: "${answer}"

Evaluate on 4 criteria (each out of 10) and return ONLY valid JSON (no markdown):
{
  "conceptUnderstanding": <1-10>,
  "answerStructure":      <1-10>,
  "keywordUsage":         <1-10>,
  "confidenceLevel":      <1-10>,
  "suggestion": "2-3 sentence specific improvement tip — what was good and what to improve",
  "overallComment": "1 encouraging sentence to motivate the candidate"
}

Scoring guide (be generous in practice mode):
- conceptUnderstanding: Did they show they understand the core concept?
- answerStructure: Was the answer organized (definition → example → conclusion)?
- keywordUsage: Did they use relevant technical terms?
- confidenceLevel: Did the answer sound confident and complete?

Minimum score should be 4 for any attempted answer. Max 10.
`.trim();

    const result = await askJSON(prompt);

    if (!result?.conceptUnderstanding) {
      return res.json({ success: true, ...fallbackFeedback(answer) });
    }

    // Clamp scores 1-10
    const clamp = (v) => Math.min(10, Math.max(1, Number(v) || 5));

    res.json({
      success: true,
      scores: {
        conceptUnderstanding: clamp(result.conceptUnderstanding),
        answerStructure:      clamp(result.answerStructure),
        keywordUsage:         clamp(result.keywordUsage),
        confidenceLevel:      clamp(result.confidenceLevel),
      },
      suggestion:     result.suggestion     || "Keep practicing — you're improving!",
      overallComment: result.overallComment || "Great effort! Keep going.",
      aiGenerated:    true,
    });
  } catch (err) {
    next(err);
  }
}

// ─── POST /api/practice/material ─────────────────────────────────────────────
async function generateMaterial(req, res, next) {
  try {
    const { topic = "JavaScript" } = req.body;

    const prompt = `
You are an expert technical educator creating concise learning material for interview preparation.

Topic: ${topic}

Generate study material. Return ONLY valid JSON (no markdown):
{
  "shortNotes": [
    "Key fact 1 about ${topic}",
    "Key fact 2",
    "Key fact 3",
    "Key fact 4"
  ],
  "importantPoints": [
    "Important interview point 1",
    "Important interview point 2",
    "Important interview point 3",
    "Important interview point 4"
  ],
  "exampleAnswer": [
    "Example phrase or snippet 1",
    "Example phrase or snippet 2",
    "Example phrase or snippet 3",
    "Example phrase or snippet 4"
  ],
  "commonMistakes": [
    "Common mistake 1 to avoid",
    "Common mistake 2",
    "Common mistake 3",
    "Common mistake 4"
  ]
}

Rules:
- shortNotes: concise facts, definitions, key properties
- importantPoints: what interviewers commonly ask about this topic
- exampleAnswer: ready-to-use phrases or code snippets for interviews
- commonMistakes: what candidates typically get wrong
- Each array must have exactly 4 items
- Keep each item under 15 words
`.trim();

    const result = await askJSON(prompt);

    if (!result?.shortNotes) {
      return res.json({ success: true, ...fallbackMaterial(topic) });
    }

    const ensure4 = (arr, fallback) =>
      Array.isArray(arr) && arr.length >= 4 ? arr.slice(0, 4) : fallback;

    const fb = fallbackMaterial(topic);

    res.json({
      success:         true,
      shortNotes:      ensure4(result.shortNotes,      fb.shortNotes),
      importantPoints: ensure4(result.importantPoints, fb.importantPoints),
      exampleAnswer:   ensure4(result.exampleAnswer,   fb.exampleAnswer),
      commonMistakes:  ensure4(result.commonMistakes,  fb.commonMistakes),
      aiGenerated:     true,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { generateQuestion, evaluatePracticeAnswer, generateMaterial };
