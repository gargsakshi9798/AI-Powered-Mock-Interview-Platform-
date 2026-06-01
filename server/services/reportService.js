/**
 * Report Service — Gemini-powered final interview report generation.
 * Falls back to static report if Gemini is unavailable.
 */

const { askJSON } = require("../utils/gemini");

// ─── Helpers ──────────────────────────────────────────────────────────────────
function average(numbers) {
  if (!numbers.length) return 0;
  return Math.round(numbers.reduce((sum, v) => sum + v, 0) / numbers.length);
}

function getScoresByType(answers, type) {
  return answers
    .filter((a) => a.question.type === type)
    .map((a) => a.evaluation.totalScore);
}

function generateParameterScores(answers) {
  return {
    accuracy:       average(answers.map((a) => a.evaluation.parameterScores.accuracy)),
    clarity:        average(answers.map((a) => a.evaluation.parameterScores.clarity)),
    depth:          average(answers.map((a) => a.evaluation.parameterScores.depth)),
    relevance:      average(answers.map((a) => a.evaluation.parameterScores.relevance)),
    timeEfficiency: average(answers.map((a) => a.evaluation.parameterScores.timeEfficiency)),
  };
}

// ─── Static fallback report ───────────────────────────────────────────────────
function staticReport(session, earlyTerminated) {
  const scores     = session.answers.map((a) => a.evaluation.totalScore);
  const finalScore = average(scores);

  const category =
    finalScore >= 75 ? "Strong" :
    finalScore >= 45 ? "Average" :
    "Needs Improvement";

  const skillBreakdown = {
    technical:      average(getScoresByType(session.answers, "Technical")),
    conceptual:     average(getScoresByType(session.answers, "Conceptual")),
    behavioral:     average(getScoresByType(session.answers, "Behavioral")),
    scenario:       average(getScoresByType(session.answers, "Scenario")),
    timeManagement: average(session.answers.map((a) => a.evaluation.parameterScores.timeEfficiency)),
  };

  const strengths = [];
  if (finalScore >= 75) {
    strengths.push("Strong understanding of role-related concepts.");
    strengths.push("Good answer structure with relevant explanation.");
  } else if (finalScore >= 45) {
    strengths.push("Basic understanding is present.");
    strengths.push("Candidate can improve quickly with structured practice.");
  } else {
    strengths.push("Candidate attempted the interview and identified improvement areas.");
  }
  if (session.analysis.matchedSkills.length > 0) {
    strengths.push(`Resume matches JD skills like ${session.analysis.matchedSkills.slice(0, 3).join(", ")}.`);
  }

  const weaknesses = [];
  if (finalScore < 75) {
    weaknesses.push("Answers need more depth and real examples.");
    weaknesses.push("Technical explanations should be more accurate and role-focused.");
  }
  if (session.analysis.missingSkills.length > 0) {
    weaknesses.push(`Needs improvement in JD skills like ${session.analysis.missingSkills.slice(0, 3).join(", ")}.`);
  }

  const hiringReadiness =
    finalScore >= 75 ? "Candidate looks ready for the given JD with strong interview performance." :
    finalScore >= 45 ? "Candidate is partially ready but needs more practice before a real interview." :
    "Candidate is not ready yet for this JD and needs focused preparation.";

  return {
    finalScore,
    category,
    skillBreakdown,
    parameterScores:   generateParameterScores(session.answers),
    strengths,
    weaknesses,
    actionableFeedback: [
      "Use STAR method for behavioral answers: Situation, Task, Action, Result.",
      "For technical answers, explain definition, use case, example, and conclusion.",
      "Practice answering within fixed time limits.",
      "Revise missing skills from the job description.",
      "Prepare 2-3 strong projects and explain your exact contribution clearly.",
    ],
    hiringReadiness,
    overallFeedback: null,
    earlyTerminated,
    aiGenerated: false,
  };
}

// ─── Gemini report ────────────────────────────────────────────────────────────
async function geminiReport(session, earlyTerminated) {
  const scores     = session.answers.map((a) => a.evaluation.totalScore);
  const finalScore = average(scores);

  const category =
    finalScore >= 75 ? "Strong" :
    finalScore >= 45 ? "Average" :
    "Needs Improvement";

  // Build Q&A summary for Gemini
  const qaSummary = session.answers.map((a, i) =>
    `Q${i + 1} [${a.question.type} | ${a.question.difficulty} | ${a.question.skill}]: ${a.question.question}\nAnswer: ${a.answer || "No answer"}\nScore: ${a.evaluation.totalScore}/100\nFeedback: ${a.evaluation.shortFeedback}`
  ).join("\n\n");

  const prompt = `
You are an expert technical interviewer writing a final performance report for a mock interview.

Candidate: ${session.candidateName || "Candidate"}
Overall score: ${finalScore}/100
Category: ${category}
Early terminated: ${earlyTerminated}
Questions answered: ${session.answers.length}

Resume skills: ${session.analysis.resumeSkills.join(", ") || "none"}
JD required skills: ${session.analysis.jdSkills.join(", ") || "none"}
Matched skills: ${session.analysis.matchedSkills.join(", ") || "none"}
Missing skills: ${session.analysis.missingSkills.join(", ") || "none"}
Role relevance: ${session.analysis.roleRelevance}%

Interview Q&A summary:
${qaSummary}

Generate a comprehensive final report. Return ONLY valid JSON (no markdown):
{
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "weaknesses": ["weakness 1", "weakness 2", "weakness 3"],
  "actionableFeedback": ["tip 1", "tip 2", "tip 3", "tip 4", "tip 5"],
  "hiringReadiness": "One sentence verdict on hiring readiness",
  "overallFeedback": "3-4 sentence overall performance summary mentioning specific answers and skills",
  "skillBreakdown": {
    "technical": <0-100>,
    "conceptual": <0-100>,
    "behavioral": <0-100>,
    "scenario": <0-100>,
    "timeManagement": <0-100>
  }
}

Rules:
- Be specific — mention actual skills and answers from the interview
- Strengths should highlight what the candidate did well
- Weaknesses should be constructive, not harsh
- Actionable feedback should be practical and specific to this candidate
- Hiring readiness should be honest and direct
`.trim();

  const result = await askJSON(prompt);
  if (!result || !result.strengths) return null;

  const skillBreakdown = result.skillBreakdown || {
    technical:      average(getScoresByType(session.answers, "Technical")),
    conceptual:     average(getScoresByType(session.answers, "Conceptual")),
    behavioral:     average(getScoresByType(session.answers, "Behavioral")),
    scenario:       average(getScoresByType(session.answers, "Scenario")),
    timeManagement: average(session.answers.map((a) => a.evaluation.parameterScores.timeEfficiency)),
  };

  return {
    finalScore,
    category,
    skillBreakdown,
    parameterScores:   generateParameterScores(session.answers),
    strengths:         result.strengths         || [],
    weaknesses:        result.weaknesses        || [],
    actionableFeedback: result.actionableFeedback || [],
    hiringReadiness:   result.hiringReadiness   || "",
    overallFeedback:   result.overallFeedback   || null,
    earlyTerminated,
    aiGenerated: true,
  };
}

// ─── Public API ───────────────────────────────────────────────────────────────
async function generateReport(session, earlyTerminated = false) {
  const aiReport = await geminiReport(session, earlyTerminated);
  if (aiReport) return aiReport;

  console.warn("[reportService] Gemini unavailable — using static report.");
  return staticReport(session, earlyTerminated);
}

module.exports = { generateReport };
