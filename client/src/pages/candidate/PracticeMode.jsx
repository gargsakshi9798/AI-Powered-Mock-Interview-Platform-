import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen, Briefcase, FileText, Users, Code2,
  Eye, Zap, ArrowRight, Loader2, RefreshCw,
  Target, Star, TrendingUp, BarChart3,
  BookMarked, ListChecks, MessageSquare, AlertTriangle,
} from "lucide-react";

import PracticeCard             from "../../components/practice/PracticeCard";
import TopicSelector            from "../../components/practice/TopicSelector";
import DifficultySelector       from "../../components/practice/DifficultySelector";
import QuestionCard             from "../../components/practice/QuestionCard";
import MaterialCard             from "../../components/practice/MaterialCard";
import FeedbackCard             from "../../components/practice/FeedbackCard";
import ProgressCard             from "../../components/practice/ProgressCard";
import PracticePerformanceChart from "../../components/practice/PracticePerformanceChart";
import { practiceApi }          from "../../services/api";

// ─── Practice type cards ──────────────────────────────────────────────────────
const PRACTICE_TYPES = [
  { icon: <BookOpen size={20} />, title: "Topic-Based Practice",     description: "Practice questions from React, JavaScript, Node.js, DBMS, OS, CN, and OOPs.", difficulty: "Easy",   color: "blue"    },
  { icon: <Briefcase size={20}/>, title: "JD-Based Practice",        description: "Paste a job description and get role-specific practice questions.",            difficulty: "Medium", color: "violet"  },
  { icon: <FileText size={20} />, title: "Resume-Based Practice",    description: "Upload or paste your resume and practice project-based questions.",            difficulty: "Medium", color: "emerald" },
  { icon: <Users size={20} />,    title: "HR / Behavioral Practice", description: "Practice common HR and behavioral interview questions using the STAR method.", difficulty: "Easy",   color: "amber"   },
  { icon: <Code2 size={20} />,    title: "DSA Practice",             description: "Practice coding logic, problem-solving, and explanation-based DSA questions.", difficulty: "Hard",   color: "rose"    },
];

// ─── Practice type → relevant topics ─────────────────────────────────────────
const PRACTICE_TYPE_TOPICS = {
  0: {
    label:             "Topic-Based Practice",
    topics:            ["React", "JavaScript", "Node.js", "MongoDB", "HTML/CSS", "TypeScript", "Express.js", "REST APIs", "Git", "Docker"],
    defaultTopic:      "React",
    defaultDifficulty: "Easy",
  },
  1: {
    label:             "JD-Based Practice",
    topics:            ["Full Stack Development", "Frontend Development", "Backend Development", "System Design", "API Design", "Microservices", "Cloud Computing", "DevOps", "Data Engineering", "Product Management"],
    defaultTopic:      "Full Stack Development",
    defaultDifficulty: "Medium",
  },
  2: {
    label:             "Resume-Based Practice",
    topics:            ["Project Explanation", "Tech Stack Used", "Problem Solved", "Team Collaboration", "Challenges Faced", "Architecture Decisions", "Performance Optimization", "Testing Strategy", "Deployment Process", "Lessons Learned"],
    defaultTopic:      "Project Explanation",
    defaultDifficulty: "Medium",
  },
  3: {
    label:             "HR / Behavioral Practice",
    topics:            ["Tell Me About Yourself", "Strengths & Weaknesses", "Conflict Resolution", "Leadership Experience", "Teamwork", "Time Management", "Career Goals", "Failure & Learning", "Motivation", "Company Research"],
    defaultTopic:      "Tell Me About Yourself",
    defaultDifficulty: "Easy",
  },
  4: {
    label:             "DSA Practice",
    topics:            ["Arrays & Strings", "Linked Lists", "Stacks & Queues", "Trees & Graphs", "Dynamic Programming", "Sorting & Searching", "Recursion", "Hash Maps", "Binary Search", "Greedy Algorithms"],
    defaultTopic:      "Arrays & Strings",
    defaultDifficulty: "Hard",
  },
};

const DEFAULT_TOPIC_CONFIG = {
  label:             "",
  topics:            ["React", "JavaScript", "Node.js", "MongoDB", "DSA", "OOPs", "DBMS", "Operating System", "Computer Networks", "HR Questions", "System Design", "TypeScript"],
  defaultTopic:      "React",
  defaultDifficulty: "Medium",
};

// ─── Material icons config ────────────────────────────────────────────────────
const MATERIAL_ICONS = [
  { icon: <BookMarked size={16} />,    title: "Short Notes",      color: "blue",    key: "shortNotes"      },
  { icon: <ListChecks size={16} />,    title: "Important Points", color: "emerald", key: "importantPoints" },
  { icon: <MessageSquare size={16} />, title: "Example Answer",   color: "violet",  key: "exampleAnswer"   },
  { icon: <AlertTriangle size={16} />, title: "Common Mistakes",  color: "amber",   key: "commonMistakes"  },
];

const PROGRESS_STATS = [
  { icon: <Target size={18} />,     label: "Questions Practiced", valueKey: "total",   sub: "This session",          tone: "blue"    },
  { icon: <Star size={18} />,       label: "Correct Answers",     valueKey: "correct", sub: "Score ≥ 7/10",          tone: "emerald" },
  { icon: <TrendingUp size={18} />, label: "Avg Score",           valueKey: "avg",     sub: "Concept understanding",  tone: "amber"   },
  { icon: <BarChart3 size={18} />,  label: "Topics Covered",      valueKey: "topics",  sub: "Unique topics",          tone: "violet"  },
];

// ─── Component ────────────────────────────────────────────────────────────────
export default function PracticeMode() {
  const navigate    = useNavigate();
  const questionRef = useRef(null);

  // ── State ──────────────────────────────────────────────────────────────────
  const [activePracticeType, setActivePracticeType] = useState(null);
  const [selectedTopic,      setSelectedTopic]      = useState(DEFAULT_TOPIC_CONFIG.defaultTopic);
  const [selectedDifficulty, setSelectedDifficulty] = useState(DEFAULT_TOPIC_CONFIG.defaultDifficulty);

  // Question
  const [currentQ,      setCurrentQ]      = useState(null);
  const [qLoading,      setQLoading]      = useState(false);
  const [qError,        setQError]        = useState("");
  const [prevQuestions, setPrevQuestions] = useState([]);

  // Material
  const [material,   setMaterial]   = useState(null);
  const [matLoading, setMatLoading] = useState(false);

  // Feedback
  const [feedback,  setFeedback]  = useState(null);
  const [fbLoading, setFbLoading] = useState(false);

  // Progress
  const [progress, setProgress] = useState({ total: 0, correct: 0, totalScore: 0, topics: new Set() });

  // ── Current topic config (based on active practice type) ──────────────────
  const topicConfig = activePracticeType !== null
    ? PRACTICE_TYPE_TOPICS[activePracticeType]
    : DEFAULT_TOPIC_CONFIG;

  // ── Fetch question ─────────────────────────────────────────────────────────
  const fetchQuestion = useCallback(async (topic, difficulty, prev = []) => {
    setQLoading(true);
    setQError("");
    setFeedback(null);
    try {
      const { data } = await practiceApi.getQuestion(topic, difficulty, prev);
      setCurrentQ(data);
      setPrevQuestions((p) => [...p.slice(-9), data.question]);
    } catch (err) {
      setQError(err.response?.data?.message || "Failed to generate question. Is the server running?");
    } finally {
      setQLoading(false);
    }
  }, []);

  // ── Fetch material ─────────────────────────────────────────────────────────
  const fetchMaterial = useCallback(async (topic) => {
    setMatLoading(true);
    try {
      const { data } = await practiceApi.getMaterial(topic);
      setMaterial(data);
    } catch {
      setMaterial(null);
    } finally {
      setMatLoading(false);
    }
  }, []);

  // ── Load on mount ──────────────────────────────────────────────────────────
  useEffect(() => {
    fetchQuestion(selectedTopic, selectedDifficulty, []);
    fetchMaterial(selectedTopic);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Practice type card clicked ─────────────────────────────────────────────
  function handleStartPractice(idx) {
    const config = PRACTICE_TYPE_TOPICS[idx];
    setActivePracticeType(idx);

    // Auto-set topic and difficulty for this practice type
    setSelectedTopic(config.defaultTopic);
    setSelectedDifficulty(config.defaultDifficulty);
    setPrevQuestions([]);

    // Fetch question + material for the default topic of this type
    fetchQuestion(config.defaultTopic, config.defaultDifficulty, []);
    fetchMaterial(config.defaultTopic);

    // Scroll to question section
    setTimeout(() => {
      questionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }

  // ── Topic changed (chip click or manual input) ─────────────────────────────
  function handleTopicChange(topic) {
    if (!topic) return;
    setSelectedTopic(topic);
    setPrevQuestions([]);
    fetchQuestion(topic, selectedDifficulty, []);
    fetchMaterial(topic);
  }

  // ── Generate button clicked ────────────────────────────────────────────────
  function handleGenerate(topic) {
    const t = topic || selectedTopic;
    if (!t) return;
    setSelectedTopic(t);
    setPrevQuestions([]);
    fetchQuestion(t, selectedDifficulty, []);
    fetchMaterial(t);
  }

  // ── Difficulty changed ─────────────────────────────────────────────────────
  function handleDifficultyChange(diff) {
    setSelectedDifficulty(diff);
    fetchQuestion(selectedTopic, diff, prevQuestions);
  }

  // ── Submit answer ──────────────────────────────────────────────────────────
  async function handleSubmitAnswer(answer) {
    if (!currentQ) return;
    setFbLoading(true);
    try {
      const { data } = await practiceApi.evaluate(
        answer,
        currentQ.question,
        selectedTopic,
        selectedDifficulty
      );
      setFeedback(data);
      const score = data.scores?.conceptUnderstanding || 0;
      setProgress((p) => ({
        total:      p.total + 1,
        correct:    p.correct + (score >= 7 ? 1 : 0),
        totalScore: p.totalScore + score,
        topics:     new Set([...p.topics, selectedTopic]),
      }));
    } catch {
      setFeedback(null);
    } finally {
      setFbLoading(false);
    }
  }

  function handleNextQuestion() {
    fetchQuestion(selectedTopic, selectedDifficulty, prevQuestions);
    setFeedback(null);
  }

  // ── Derived progress ───────────────────────────────────────────────────────
  const progressValues = {
    total:   progress.total || "—",
    correct: progress.correct || "—",
    avg:     progress.total ? `${Math.round(progress.totalScore / progress.total)}/10` : "—",
    topics:  progress.topics.size || "—",
  };

  return (
    <div className="space-y-8">

      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-600 text-white">
              <BookOpen size={16} />
            </span>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">Practice Mode</h1>
          </div>
          <p className="mt-1.5 text-sm text-slate-500">
            Strengthen your concepts before a real interview — powered by Gemini AI.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => questionRef.current?.scrollIntoView({ behavior: "smooth" })}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50"
          >
            <Eye size={14} /> View Progress
          </button>
          <button
            onClick={() => questionRef.current?.scrollIntoView({ behavior: "smooth" })}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 active:scale-95"
          >
            <Zap size={14} /> Start Practice
          </button>
        </div>
      </div>

      {/* ── Practice Type Cards ──────────────────────────────────────────── */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold text-slate-900">Choose Practice Type</h2>
          {activePracticeType !== null && (
            <span className="flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
              Active: {PRACTICE_TYPE_TOPICS[activePracticeType].label}
            </span>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {PRACTICE_TYPES.map((card, i) => (
            <PracticeCard
              key={card.title}
              {...card}
              active={activePracticeType === i}
              onStart={() => handleStartPractice(i)}
            />
          ))}
        </div>
      </section>

      {/* ── Topic + Difficulty ───────────────────────────────────────────── */}
      <section
        ref={questionRef}
        className="scroll-mt-20 space-y-5 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
      >
        <TopicSelector
          selected={selectedTopic}
          onChange={handleTopicChange}
          onGenerate={handleGenerate}
          generating={qLoading}
          suggestedTopics={topicConfig.topics}
          practiceTypeLabel={topicConfig.label}
        />
        <div className="border-t border-slate-100 pt-5">
          <DifficultySelector
            selected={selectedDifficulty}
            onChange={handleDifficultyChange}
          />
        </div>
      </section>

      {/* ── Question + Material ──────────────────────────────────────────── */}
      <section className="grid gap-6 lg:grid-cols-3">

        {/* Left: Question + Feedback */}
        <div className="lg:col-span-2 space-y-4">

          {qLoading && (
            <div className="flex min-h-[200px] items-center justify-center rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="flex flex-col items-center gap-3 text-slate-400">
                <Loader2 size={28} className="animate-spin text-violet-500" />
                <p className="text-sm font-semibold">Gemini is generating your question…</p>
                <p className="text-xs text-slate-400">Topic: {selectedTopic} · {selectedDifficulty}</p>
              </div>
            </div>
          )}

          {!qLoading && qError && (
            <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
              <p className="text-sm font-semibold text-red-700">{qError}</p>
              <button
                onClick={() => fetchQuestion(selectedTopic, selectedDifficulty, prevQuestions)}
                className="mx-auto mt-3 flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                <RefreshCw size={13} /> Retry
              </button>
            </div>
          )}

          {!qLoading && !qError && currentQ && (
            <QuestionCard
              question={currentQ.question}
              topic={currentQ.topic || selectedTopic}
              difficulty={currentQ.difficulty || selectedDifficulty}
              hint={currentQ.hint}
              sampleAnswer={currentQ.sampleAnswer}
              onSubmit={handleSubmitAnswer}
              onNext={handleNextQuestion}
              showFeedback={!!feedback}
            />
          )}

          {fbLoading && (
            <div className="flex items-center justify-center gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-5">
              <Loader2 size={18} className="animate-spin text-blue-500" />
              <p className="text-sm font-semibold text-blue-700">Gemini is evaluating your answer…</p>
            </div>
          )}

          {!fbLoading && feedback && (
            <FeedbackCard
              scores={feedback.scores}
              suggestion={feedback.suggestion}
              overallComment={feedback.overallComment}
              aiGenerated={feedback.aiGenerated}
            />
          )}
        </div>

        {/* Right: Learning Material */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900">Related Learning Material</h3>
            {matLoading && <Loader2 size={14} className="animate-spin text-violet-500" />}
            {material?.aiGenerated && (
              <span className="rounded-full bg-violet-50 px-2 py-0.5 text-xs font-semibold text-violet-600">
                AI Generated
              </span>
            )}
          </div>

          {matLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-100" />
              ))
            : material
              ? MATERIAL_ICONS.map(({ icon, title, color, key }) => (
                  <MaterialCard key={title} icon={icon} title={title} color={color} points={material[key] || []} />
                ))
              : (
                <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-400">
                  Select a topic to load learning material.
                </div>
              )
          }
        </div>
      </section>

      {/* ── Progress Summary ─────────────────────────────────────────────── */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold text-slate-900">Practice Progress</h2>
          {progress.total > 0 && (
            <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
              {progress.total} question{progress.total !== 1 ? "s" : ""} this session
            </span>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PROGRESS_STATS.map((s) => (
            <ProgressCard
              key={s.label}
              icon={s.icon}
              label={s.label}
              value={progressValues[s.valueKey]}
              sub={s.sub}
              tone={s.tone}
            />
          ))}
        </div>
      </section>

      {/* ── Performance Chart ────────────────────────────────────────────── */}
      <section>
        <PracticePerformanceChart />
      </section>

      {/* ── CTA ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-8 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-8 right-32 h-32 w-32 rounded-full bg-white/5" />
        <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="rounded-xl bg-violet-500/20 p-2">
                <Zap size={18} className="text-violet-300" />
              </span>
              <span className="text-sm font-semibold text-slate-400">
                {progress.total > 0
                  ? `You've practiced ${progress.total} question${progress.total !== 1 ? "s" : ""} this session`
                  : "Practice a few questions to build confidence"}
              </span>
            </div>
            <h2 className="text-2xl font-black">Ready for a real mock interview?</h2>
            <p className="mt-2 max-w-lg text-sm text-slate-400">
              Once you&apos;re confident with practice, start a timed interview with full AI evaluation — adaptive questions, backend-controlled timer, and a detailed scorecard.
            </p>
          </div>
          <button
            onClick={() => navigate("/candidate/interview/new")}
            className="flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-slate-900 shadow-sm transition hover:bg-slate-100 active:scale-95"
          >
            Start Real Interview <ArrowRight size={16} />
          </button>
        </div>
      </section>

    </div>
  );
}
