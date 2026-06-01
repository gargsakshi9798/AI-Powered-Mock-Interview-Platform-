/**
 * Interview Controller — ALL security decisions here.
 * Timer, score, difficulty, session status — all backend-controlled.
 * Frontend sends ONLY answer text.
 */

const { Sessions }           = require("../utils/store");
const { analyzeResumeAndJD } = require("../utils/textAnalyzer");
const { createQuestion }     = require("../services/questionService");
const { evaluateAnswer, getInterviewerMood, getNextDifficulty } = require("../services/evaluationService");
const { generateReport }     = require("../services/reportService");

const MAX_QUESTIONS        = parseInt(process.env.MAX_QUESTIONS)        || 6;
const SESSION_EXPIRY_HOURS = parseInt(process.env.SESSION_EXPIRY_HOURS) || 2;
const EARLY_STOP_AFTER     = parseInt(process.env.EARLY_STOP_AFTER)     || 3;
const EARLY_STOP_THRESHOLD = parseInt(process.env.EARLY_STOP_THRESHOLD) || 35;

// ─── Helpers ──────────────────────────────────────────────────────────────────
function avg(arr) {
  if (!arr.length) return 0;
  return Math.round(arr.reduce((s, v) => s + v, 0) / arr.length);
}

function timeLimitFor(difficulty) {
  return difficulty === "Hard" ? 120 : difficulty === "Medium" ? 90 : 60;
}

function userId(user) {
  return String(user._id || user.id);
}

function sessionUserId(session) {
  return String(session.userId?._id || session.userId);
}

async function checkAndExpire(session) {
  if (
    session.status === "IN_PROGRESS" &&
    session.expiresAt &&
    new Date() > new Date(session.expiresAt)
  ) {
    session.status  = "EXPIRED";
    session.endTime = new Date().toISOString();
    await Sessions.save(session);
    return true;
  }
  return false;
}

// ─── POST /api/interview/start ────────────────────────────────────────────────
async function startInterview(req, res, next) {
  try {
    const { resume, jobDescription, targetRole } = req.body;

    if (!resume?.trim() || !jobDescription?.trim()) {
      return res.status(400).json({ success: false, message: "Resume and job description are required." });
    }

    // One active session per candidate — auto-terminate any existing session
    const active = await Sessions.findActiveByUser(userId(req.user));
    if (active) {
      const isExpired = active.expiresAt && new Date() > new Date(active.expiresAt);
      const isBroken  = !active.questions || active.questions.length === 0;

      // Generate a report for sessions that have answers before terminating
      if (!isExpired && !isBroken && active.answers?.length > 0) {
        try {
          const reportInput = {
            candidateName: active.userName,
            analysis:      active.analysis,
            answers: active.answers.map((a, i) => ({
              question:   { question: active.questions[i]?.text || "", type: active.questions[i]?.type, skill: active.questions[i]?.skill },
              answer:     a.answerText,
              evaluation: { totalScore: a.scores.total, parameterScores: a.parameterScores, shortFeedback: a.shortFeedback },
            })),
          };
          active.report = await generateReport(reportInput, false);
        } catch {
          // Report generation failed — terminate without report
        }
      }

      active.status  = isExpired ? "EXPIRED" : "TERMINATED";
      active.endTime = new Date().toISOString();
      await Sessions.save(active);
      // Fall through to create new session
    }

    const analysis        = analyzeResumeAndJD(resume, jobDescription);
    const startDifficulty = analysis.roleRelevance >= 70 ? "Medium" : "Easy";
    const now             = new Date();
    const expiresAt       = new Date(now.getTime() + SESSION_EXPIRY_HOURS * 60 * 60 * 1000);

    // Generate first question BEFORE creating the session so we never
    // leave an IN_PROGRESS session with no questions if Gemini fails.
    const qData = await createQuestion({
      analysis,
      currentQuestionIndex: 0,
      currentDifficulty:    startDifficulty,
      interviewerMood:      "Neutral",
      answers:              [],
    });

    const questionStartTime = new Date();
    const maxAllowedTime    = timeLimitFor(startDifficulty);

    const firstQuestion = {
      questionIndex:     0,
      text:              qData.question,
      type:              qData.type     || "Technical",
      skill:             qData.skill    || "",
      difficulty:        startDifficulty,
      hint:              qData.hint     || null,
      maxAllowedTime,
      questionStartTime: questionStartTime.toISOString(),
      aiGenerated:       qData.aiGenerated || false,
    };

    // Create session with the first question already included
    const session = await Sessions.create({
      userId:      userId(req.user),
      userName:    req.user.name,
      resumeText:  resume,
      jobDescription,
      targetRole:  targetRole || "Software Engineer",
      analysis,
      status:      "IN_PROGRESS",
      currentQuestionIndex: 0,
      currentDifficulty:    startDifficulty,
      averageScore:         0,
      interviewerMood:      "Neutral",
      startTime:   now.toISOString(),
      expiresAt:   expiresAt.toISOString(),
      endTime:     null,
      questions:   [firstQuestion],
      answers:     [],
      report:      null,
    });

    const sessionId = String(session._id || session.id);

    res.status(201).json({
      success:   true,
      sessionId,
      question: {
        index:          0,
        text:           qData.question,
        type:           qData.type,
        skill:          qData.skill,
        difficulty:     startDifficulty,
        hint:           qData.hint || null,
        maxAllowedTime,
        remainingTime:  maxAllowedTime,
        questionStartTime: questionStartTime.toISOString(),
        totalQuestions: MAX_QUESTIONS,
      },
      session: {
        status:     "IN_PROGRESS",
        expiresAt:  expiresAt.toISOString(),
        targetRole: session.targetRole,
      },
    });
  } catch (err) {
    next(err);
  }
}

// ─── GET /api/interview/:sessionId/current-question ───────────────────────────
async function getCurrentQuestion(req, res, next) {
  try {
    const session = await Sessions.findById(req.params.sessionId);
    if (!session) return res.status(404).json({ success: false, message: "Session not found." });

    if (sessionUserId(session) !== userId(req.user)) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }

    const expired = await checkAndExpire(session);
    if (expired) return res.status(410).json({ success: false, message: "Session expired.", status: "EXPIRED" });

    if (session.status !== "IN_PROGRESS") {
      return res.status(400).json({ success: false, message: `Session is ${session.status}.`, status: session.status });
    }

    const idx      = session.currentQuestionIndex;
    const question = session.questions[idx];
    if (!question) return res.status(500).json({ success: false, message: "Session has no current question. Please start a new interview." });

    const elapsed   = Math.floor((Date.now() - new Date(question.questionStartTime).getTime()) / 1000);
    const remaining = Math.max(0, question.maxAllowedTime - elapsed);

    res.json({
      success: true,
      question: {
        index:          idx,
        text:           question.text,
        type:           question.type,
        skill:          question.skill,
        difficulty:     question.difficulty,
        hint:           question.hint,
        maxAllowedTime: question.maxAllowedTime,
        remainingTime:  remaining,
        questionStartTime: question.questionStartTime,
        totalQuestions: MAX_QUESTIONS,
      },
      session: {
        status:        session.status,
        expiresAt:     session.expiresAt,
        averageScore:  session.averageScore,
        answeredCount: session.answers.length,
      },
    });
  } catch (err) {
    next(err);
  }
}

// ─── POST /api/interview/:sessionId/submit-answer ─────────────────────────────
async function submitAnswer(req, res, next) {
  try {
    const { answer } = req.body; // ONLY answer text — score never accepted from frontend

    const session = await Sessions.findById(req.params.sessionId);
    if (!session) return res.status(404).json({ success: false, message: "Session not found." });

    // ── Security checks ───────────────────────────────────────────────────────
    if (sessionUserId(session) !== userId(req.user)) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }
    if (session.status !== "IN_PROGRESS") {
      return res.status(400).json({ success: false, message: `Session is ${session.status}.`, status: session.status });
    }
    const expired = await checkAndExpire(session);
    if (expired) return res.status(410).json({ success: false, message: "Session expired.", status: "EXPIRED" });

    const idx = session.currentQuestionIndex;

    // Duplicate submission check
    const alreadyAnswered = session.answers.some((a) => a.questionIndex === idx);
    if (alreadyAnswered) {
      return res.status(409).json({ success: false, message: "This question has already been answered." });
    }

    const question = session.questions[idx];
    if (!question) return res.status(400).json({ success: false, message: "No active question." });

    // ── Backend timer validation ──────────────────────────────────────────────
    const now          = new Date();
    const timeTakenSec = Math.round((now - new Date(question.questionStartTime)) / 1000);
    const isTimeUp     = timeTakenSec > question.maxAllowedTime + 5; // 5s grace

    // ── Evaluate via Gemini (backend only) ────────────────────────────────────
    const evaluation = await evaluateAnswer({
      answer:   answer || "",
      question: { question: question.text, type: question.type, skill: question.skill, difficulty: question.difficulty },
      analysis: session.analysis,
      isTimeUp,
    });

    // Save answer with backend-calculated scores
    const answerRecord = {
      questionIndex:    idx,
      answerText:       answer || "",
      submittedAt:      now.toISOString(),
      timeTakenSeconds: timeTakenSec,
      isTimeUp,
      scores: {
        accuracy:       evaluation.criteria.accuracy,
        clarity:        evaluation.criteria.clarity,
        depth:          evaluation.criteria.depth,
        relevance:      evaluation.criteria.relevance,
        timeEfficiency: evaluation.criteria.timeEfficiency,
        total:          evaluation.totalScore,
      },
      parameterScores:  evaluation.parameterScores,
      shortFeedback:    evaluation.shortFeedback,
      detailedFeedback: evaluation.detailedFeedback || null,
      aiEvaluated:      evaluation.aiEvaluated || false,
    };

    session.answers = [...(session.answers || []), answerRecord];
    session.averageScore    = avg(session.answers.map((a) => a.scores.total));
    session.interviewerMood = getInterviewerMood(evaluation.totalScore);

    // ── Early termination ─────────────────────────────────────────────────────
    const shouldTerminate = session.answers.length >= EARLY_STOP_AFTER && session.averageScore < EARLY_STOP_THRESHOLD;
    const isCompleted     = session.answers.length >= MAX_QUESTIONS;

    if (shouldTerminate || isCompleted) {
      const reportInput = {
        candidateName: session.userName,
        analysis:      session.analysis,
        answers: session.answers.map((a, i) => ({
          question:   { question: session.questions[i]?.text || "", type: session.questions[i]?.type, skill: session.questions[i]?.skill },
          answer:     a.answerText,
          evaluation: { totalScore: a.scores.total, parameterScores: a.parameterScores, shortFeedback: a.shortFeedback },
        })),
      };

      const report = await generateReport(reportInput, shouldTerminate);
      report.questionsCount = session.answers.length;

      session.report  = report;
      session.status  = shouldTerminate ? "TERMINATED" : "COMPLETED";
      session.endTime = now.toISOString();
      await Sessions.save(session);

      return res.json({
        success:  true,
        finished: true,
        status:   session.status,
        evaluation: {
          score:           evaluation.totalScore,
          feedback:        evaluation.shortFeedback,
          parameterScores: evaluation.parameterScores,
        },
        report: {
          finalScore:         report.finalScore,
          category:           report.category,
          hiringReadiness:    report.hiringReadiness,
          overallFeedback:    report.overallFeedback,
          strengths:          report.strengths,
          weaknesses:         report.weaknesses,
          actionableFeedback: report.actionableFeedback,
          parameterScores:    report.parameterScores,
          earlyTerminated:    report.earlyTerminated,
        },
        sessionId: String(session._id || session.id),
      });
    }

    // ── Continue — generate next question ─────────────────────────────────────
    const nextIdx        = idx + 1;
    const nextDifficulty = getNextDifficulty(session.currentDifficulty, evaluation.totalScore);

    const nextQData = await createQuestion({
      analysis:             session.analysis,
      currentQuestionIndex: nextIdx,
      currentDifficulty:    nextDifficulty,
      interviewerMood:      session.interviewerMood,
      answers: session.answers.map((a, i) => ({
        question: { question: session.questions[i]?.text || "" },
        answer:   a.answerText,
      })),
    });

    const nextStart      = new Date();
    const nextTimeLimit  = timeLimitFor(nextDifficulty);

    const nextQuestion = {
      questionIndex:     nextIdx,
      text:              nextQData.question,
      type:              nextQData.type  || "Technical",
      skill:             nextQData.skill || "",
      difficulty:        nextDifficulty,
      hint:              nextQData.hint  || null,
      maxAllowedTime:    nextTimeLimit,
      questionStartTime: nextStart.toISOString(),
      aiGenerated:       nextQData.aiGenerated || false,
    };

    session.questions            = [...(session.questions || []), nextQuestion];
    session.currentQuestionIndex = nextIdx;
    session.currentDifficulty    = nextDifficulty;
    await Sessions.save(session);

    res.json({
      success:  true,
      finished: false,
      evaluation: {
        score:           evaluation.totalScore,
        feedback:        evaluation.shortFeedback,
        parameterScores: evaluation.parameterScores,
      },
      nextQuestion: {
        index:          nextIdx,
        text:           nextQData.question,
        type:           nextQData.type,
        skill:          nextQData.skill,
        difficulty:     nextDifficulty,
        hint:           nextQData.hint || null,
        maxAllowedTime: nextTimeLimit,
        remainingTime:  nextTimeLimit,
        questionStartTime: nextStart.toISOString(),
        totalQuestions: MAX_QUESTIONS,
      },
      session: {
        averageScore:  session.averageScore,
        answeredCount: session.answers.length,
        mood:          session.interviewerMood,
      },
    });
  } catch (err) {
    next(err);
  }
}

// ─── GET /api/interview/:sessionId/scorecard ──────────────────────────────────
async function getScorecard(req, res, next) {
  try {
    const session = await Sessions.findByIdPopulated(req.params.sessionId);
    if (!session) return res.status(404).json({ success: false, message: "Session not found." });

    const sUid = String(session.userId?._id || session.userId);
    if (req.user.role !== "admin" && sUid !== userId(req.user)) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }

    if (!session.report) {
      return res.status(400).json({ success: false, message: "Interview not completed yet." });
    }

    res.json({
      success: true,
      scorecard: {
        sessionId:      String(session._id || session.id),
        userName:       session.userName,
        targetRole:     session.targetRole,
        status:         session.status,
        startTime:      session.startTime,
        endTime:        session.endTime,
        totalQuestions: session.answers.length,
        report:         session.report,
        answers: session.answers.map((a, i) => ({
          questionIndex:   a.questionIndex,
          question:        session.questions[i]?.text || "",
          answer:          a.answerText,
          score:           a.scores.total,
          feedback:        a.shortFeedback,
          timeTaken:       a.timeTakenSeconds,
          isTimeUp:        a.isTimeUp,
          parameterScores: a.parameterScores,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
}

// ─── POST /api/interview/:sessionId/end ──────────────────────────────────────
async function endInterview(req, res, next) {
  try {
    const session = await Sessions.findById(req.params.sessionId);
    if (!session) return res.status(404).json({ success: false, message: "Session not found." });

    if (sessionUserId(session) !== userId(req.user)) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }

    if (!["IN_PROGRESS", "NOT_STARTED"].includes(session.status)) {
      return res.status(400).json({ success: false, message: `Session is already ${session.status}.` });
    }

    if (session.answers?.length > 0) {
      const reportInput = {
        candidateName: session.userName,
        analysis:      session.analysis,
        answers: session.answers.map((a, i) => ({
          question:   { question: session.questions[i]?.text || "", type: session.questions[i]?.type, skill: session.questions[i]?.skill },
          answer:     a.answerText,
          evaluation: { totalScore: a.scores.total, parameterScores: a.parameterScores, shortFeedback: a.shortFeedback },
        })),
      };
      session.report = await generateReport(reportInput, false);
    }

    session.status  = "TERMINATED";
    session.endTime = new Date().toISOString();
    await Sessions.save(session);

    res.json({
      success:   true,
      message:   "Interview ended.",
      sessionId: String(session._id || session.id),
      status:    session.status,
      report:    session.report || null,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { startInterview, getCurrentQuestion, submitAnswer, getScorecard, endInterview };
