import {
  ArrowRight, Brain, Clock, BarChart3, ShieldCheck,
  CheckCircle2, Zap, FileText, Timer, Star,
  ChevronRight, Mail, Users, TrendingUp, Target,
  MessageSquare, Award, Sparkles, CircleCheck,
  BookOpen, Mic, ClipboardList, Activity
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// ─── Smooth scroll helper (exported for Navbar & Footer) ─────────────────────
export function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ─── Static data ──────────────────────────────────────────────────────────────

const stats = [
  { value: "10K+",      label: "Interviews Completed" },
  { value: "94%",       label: "Candidate Satisfaction" },
  { value: "6",         label: "Evaluation Parameters" },
  { value: "Real-time", label: "AI Feedback" },
];

const features = [
  {
    icon: <FileText size={22} />,
    title: "Resume & JD Analysis",
    text: "Paste your resume and target job description. Our AI extracts skills, identifies gaps, and calibrates every question to your exact profile — no generic questions.",
    badge: "Smart Parsing",
  },
  {
    icon: <Brain size={22} />,
    title: "Adaptive AI Interviewer",
    text: "Questions evolve based on your answers in real-time — technical deep-dives, behavioral scenarios, conceptual checks, and situational problems, just like a real panel.",
    badge: "AI-Powered",
  },
  {
    icon: <Timer size={22} />,
    title: "Timed Question Pressure",
    text: "Every question has a strict countdown. Time efficiency is scored independently so you build the stamina and composure needed in actual high-pressure interviews.",
    badge: "Pressure Training",
  },
  {
    icon: <BarChart3 size={22} />,
    title: "Detailed Scorecard",
    text: "Radar charts, skill-wise performance breakdowns, and per-answer feedback on accuracy, clarity, depth, and relevance — all in one professional report.",
    badge: "Visual Analytics",
  },
  {
    icon: <Target size={22} />,
    title: "Hiring Readiness Score",
    text: "A single objective verdict — Strong, Average, or Needs Improvement — backed by a 100-point scoring model across all evaluation dimensions.",
    badge: "Objective Scoring",
  },
  {
    icon: <Zap size={22} />,
    title: "Instant Feedback Loop",
    text: "Don't wait days for feedback. Get a complete evaluation report the moment your session ends, with actionable insights to improve before your next attempt.",
    badge: "Immediate Results",
  },
];

const steps = [
  {
    icon: <FileText size={20} />,
    label: "Upload Your Resume",
    desc: "Paste your resume text or key skills. The AI extracts your technical stack, experience level, and domain expertise automatically.",
  },
  {
    icon: <ClipboardList size={20} />,
    label: "Add the Job Description",
    desc: "Drop in the JD for the role you're targeting. The system maps your profile against the requirements and identifies skill gaps.",
  },
  {
    icon: <Brain size={20} />,
    label: "AI Calibrates the Interview",
    desc: "Skills are matched, difficulty is calibrated, and a personalised question set is generated — no two interviews are the same.",
  },
  {
    icon: <Mic size={20} />,
    label: "Interview Begins",
    desc: "Adaptive questions appear one by one with a live countdown timer. Answer each within the time limit to simulate real interview conditions.",
  },
  {
    icon: <Activity size={20} />,
    label: "Real-time Evaluation",
    desc: "Each answer is evaluated on accuracy, clarity, depth, relevance, and time efficiency as you go.",
  },
  {
    icon: <Award size={20} />,
    label: "Receive Your Scorecard",
    desc: "Get a full professional report with graphs, per-answer feedback, skill ratings, and your final hiring-readiness verdict.",
  },
];

const testimonials = [
  {
    name: "Priya Sharma",
    role: "SDE-2 at a product startup",
    text: "InterviewIQ's adaptive questions caught gaps I didn't even know I had. The scorecard was brutally honest — exactly what I needed before my actual interviews.",
    rating: 5,
  },
  {
    name: "Arjun Mehta",
    role: "Final year CS student",
    text: "The timed pressure feature is a game-changer. I used to freeze under time constraints. After 10 sessions on InterviewIQ, I felt completely in control.",
    rating: 5,
  },
  {
    name: "Sneha Kapoor",
    role: "Backend Engineer, 3 YOE",
    text: "The resume + JD matching is incredibly accurate. Every question felt relevant to the actual role I was applying for. Landed the offer after 2 weeks of practice.",
    rating: 5,
  },
];

const faqs = [
  {
    q: "Do I need an account to try InterviewIQ?",
    a: "You can explore the platform and take a demo interview without signing up. Create a free account to save your history, track progress, and access full scorecards.",
  },
  {
    q: "How does the AI generate questions?",
    a: "The AI analyses your resume and the job description to identify relevant skills and experience levels. It then generates a mix of technical, behavioral, conceptual, and scenario-based questions calibrated to your profile.",
  },
  {
    q: "What does the scorecard include?",
    a: "Your scorecard includes a 100-point readiness score, per-answer feedback on 5 dimensions (accuracy, clarity, depth, relevance, time efficiency), a radar chart, skill-wise performance bars, and a final hiring verdict.",
  },
  {
    q: "Can I retake an interview?",
    a: "Yes. Every session generates a fresh set of questions based on your profile. You can retake as many times as you want and track your improvement over time in the History section.",
  },
  {
    q: "Is InterviewIQ suitable for experienced professionals?",
    a: "Absolutely. The AI calibrates difficulty based on your experience level and the seniority of the target role. Whether you're a fresher or a 10-year veteran, the questions adapt accordingly.",
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionLabel({ children }) {
  return (
    <span className="inline-block rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1 text-sm font-semibold text-blue-700">
      {children}
    </span>
  );
}

function StarRating({ count }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} size={14} className="fill-amber-400 text-amber-400" />
      ))}
    </div>
  );
}

function FaqItem({ q, a }) {
  return (
    <details className="group rounded-2xl border border-slate-100 bg-white">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 font-semibold text-slate-900 marker:hidden">
        {q}
        <ChevronRight
          size={18}
          className="shrink-0 text-slate-400 transition-transform group-open:rotate-90"
        />
      </summary>
      <p className="border-t border-slate-100 px-6 py-4 text-sm leading-7 text-slate-500">{a}</p>
    </details>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function Home() {
  const navigate        = useNavigate();
  const { isAuthenticated } = useAuth();

  function handleGetStarted() {
    navigate(isAuthenticated ? "/candidate/interview/new" : "/register");
  }

  return (
    <div>

      {/* ════════════════════════════════════════════════════════════════════
          HERO
      ════════════════════════════════════════════════════════════════════ */}
      <section id="home" className="relative overflow-hidden py-20 lg:py-28">

        {/* Ambient background blobs */}
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-32 left-1/2 h-[700px] w-[700px] -translate-x-1/2 rounded-full bg-blue-100 opacity-40 blur-3xl" />
          <div className="absolute -bottom-20 right-0 h-[400px] w-[400px] rounded-full bg-indigo-100 opacity-30 blur-3xl" />
        </div>

        <div className="mx-auto max-w-4xl text-center">

          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-1.5 text-sm font-semibold text-blue-700">
            <Sparkles size={14} className="text-blue-500" />
            AI-Powered Mock Interview Platform
          </div>

          {/* Headline */}
          <h1 className="mt-6 text-5xl font-black leading-[1.1] tracking-tight text-slate-950 lg:text-6xl">
            Land your dream job with{" "}
            <span className="relative inline-block text-blue-600">
              smarter practice
            </span>
          </h1>

          {/* Sub-headline */}
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-500">
            InterviewIQ analyses your resume and job description, generates adaptive questions,
            tracks your time, evaluates every answer, and delivers a professional hiring-readiness
            scorecard — all in one session.
          </p>

          {/* CTAs */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={handleGetStarted}
              className="flex items-center gap-2 rounded-2xl bg-blue-600 px-7 py-3.5 font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-95"
            >
              Start for free <ArrowRight size={17} />
            </button>
            <button
              onClick={() => scrollToSection("how-it-works")}
              className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-7 py-3.5 font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-95"
            >
              See how it works <ChevronRight size={17} />
            </button>
          </div>

          {/* Trust signals */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-5 text-sm text-slate-500">
            {["No credit card required", "Free to start", "Results in minutes"].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <CircleCheck size={15} className="text-green-500" />
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Stats strip */}
        <div className="mx-auto mt-16 grid max-w-3xl grid-cols-2 gap-4 md:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-slate-100 bg-white px-4 py-5 text-center shadow-sm"
            >
              <p className="text-2xl font-black text-blue-600">{s.value}</p>
              <p className="mt-1 text-xs font-medium text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          FEATURES
      ════════════════════════════════════════════════════════════════════ */}
      <section id="features" className="scroll-mt-20 py-20">

        <div className="mx-auto max-w-2xl text-center">
          <SectionLabel>Features</SectionLabel>
          <h2 className="mt-4 text-4xl font-black tracking-tight text-slate-950">
            Everything you need to ace the interview
          </h2>
          <p className="mt-4 text-slate-500">
            Built to simulate a real-world technical interview — from resume parsing to final verdict.
            No fluff, no filler.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="group rounded-3xl border border-slate-100 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <span className="inline-flex rounded-2xl bg-blue-50 p-3 text-blue-600 transition group-hover:bg-blue-100">
                  {f.icon}
                </span>
                <span className="rounded-full bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-500">
                  {f.badge}
                </span>
              </div>
              <h3 className="mt-4 font-bold text-slate-900">{f.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          HOW IT WORKS
      ════════════════════════════════════════════════════════════════════ */}
      <section id="how-it-works" className="scroll-mt-20 py-20">

        <div className="mx-auto max-w-2xl text-center">
          <SectionLabel>How It Works</SectionLabel>
          <h2 className="mt-4 text-4xl font-black tracking-tight text-slate-950">
            From resume to readiness in 6 steps
          </h2>
          <p className="mt-4 text-slate-500">
            A clean, end-to-end interview pipeline. Set up in under 2 minutes, results in under 30.
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-2xl space-y-3">
          {steps.map((step, i) => (
            <div
              key={step.label}
              className="flex items-start gap-5 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              {/* Step number */}
              <div className="flex shrink-0 flex-col items-center gap-1">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-sm font-bold text-white">
                  {i + 1}
                </span>
                {i < steps.length - 1 && (
                  <div className="h-4 w-px bg-blue-100" />
                )}
              </div>
              {/* Content */}
              <div className="pt-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-blue-500">{step.icon}</span>
                  <p className="font-bold text-slate-900">{step.label}</p>
                </div>
                <p className="mt-1 text-sm leading-6 text-slate-500">{step.desc}</p>
              </div>
              {/* Done indicator */}
              <CheckCircle2 size={18} className="ml-auto mt-2 shrink-0 text-blue-200" />
            </div>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          SOCIAL PROOF / TESTIMONIALS
      ════════════════════════════════════════════════════════════════════ */}
      <section className="scroll-mt-20 py-20">

        <div className="mx-auto max-w-2xl text-center">
          <SectionLabel>Testimonials</SectionLabel>
          <h2 className="mt-4 text-4xl font-black tracking-tight text-slate-950">
            Candidates who prepared smarter
          </h2>
          <p className="mt-4 text-slate-500">
            Real feedback from engineers and students who used InterviewIQ to prepare for their interviews.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className="flex flex-col gap-4 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm"
            >
              <StarRating count={t.rating} />
              <p className="flex-1 text-sm leading-7 text-slate-600">
                &ldquo;{t.text}&rdquo;
              </p>
              <div className="flex items-center gap-3 border-t border-slate-100 pt-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                  {t.name.charAt(0)}
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{t.name}</p>
                  <p className="text-xs text-slate-400">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          DEMO / CTA BANNER
      ════════════════════════════════════════════════════════════════════ */}
      <section id="demo" className="scroll-mt-20 py-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-blue-600 to-indigo-700 px-8 py-16 text-center shadow-xl">

          {/* Background decoration */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white opacity-5" />
            <div className="absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-white opacity-5" />
          </div>

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-sm font-semibold text-white">
              <Zap size={13} className="fill-white text-white" />
              Live Demo — No account needed
            </span>

            <h2 className="mt-5 text-4xl font-black tracking-tight text-white lg:text-5xl">
              Ready to test yourself?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-blue-100">
              Jump straight into a mock interview with a sample resume and job description.
              See exactly what the platform feels like before you commit.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={handleGetStarted}
                className="flex items-center gap-2 rounded-2xl bg-white px-7 py-3.5 font-semibold text-blue-700 shadow transition hover:bg-blue-50 active:scale-95"
              >
                Start Interview Now <ArrowRight size={17} />
              </button>
              <button
                onClick={() => scrollToSection("features")}
                className="flex items-center gap-2 rounded-2xl border border-white/30 px-7 py-3.5 font-semibold text-white transition hover:bg-white/10 active:scale-95"
              >
                Explore features
              </button>
            </div>

            {/* Mini stats */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-8">
              {[
                { icon: <Clock size={16} />, text: "~25 min per session" },
                { icon: <TrendingUp size={16} />, text: "Track progress over time" },
                { icon: <BookOpen size={16} />, text: "4 question categories" },
              ].map((item) => (
                <span key={item.text} className="flex items-center gap-2 text-sm font-medium text-blue-100">
                  {item.icon}
                  {item.text}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          FAQ
      ════════════════════════════════════════════════════════════════════ */}
      <section className="scroll-mt-20 py-20">

        <div className="mx-auto max-w-2xl text-center">
          <SectionLabel>FAQ</SectionLabel>
          <h2 className="mt-4 text-4xl font-black tracking-tight text-slate-950">
            Frequently asked questions
          </h2>
          <p className="mt-4 text-slate-500">
            Everything you need to know before your first session.
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-2xl space-y-3">
          {faqs.map((faq) => (
            <FaqItem key={faq.q} q={faq.q} a={faq.a} />
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          CONTACT
      ════════════════════════════════════════════════════════════════════ */}
      <section id="contact" className="scroll-mt-20 py-20">

        <div className="mx-auto max-w-2xl text-center">
          <SectionLabel>Contact</SectionLabel>
          <h2 className="mt-4 text-4xl font-black tracking-tight text-slate-950">
            Get in touch
          </h2>
          <p className="mt-4 text-slate-500">
            Questions, feedback, or partnership enquiries — we&apos;re here to help.
          </p>
        </div>

        <div className="mx-auto mt-10 grid max-w-2xl gap-5 md:grid-cols-2">
          <div className="flex items-start gap-4 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
            <span className="rounded-2xl bg-blue-50 p-3 text-blue-600">
              <Mail size={20} />
            </span>
            <div>
              <p className="font-bold text-slate-900">Email us</p>
              <p className="mt-1 text-sm text-slate-500">support@interviewiq.demo</p>
              <p className="mt-0.5 text-xs text-slate-400">We reply within 24 hours</p>
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
            <span className="rounded-2xl bg-blue-50 p-3 text-blue-600">
              <Users size={20} />
            </span>
            <div>
              <p className="font-bold text-slate-900">Team</p>
              <p className="mt-1 text-sm text-slate-500">InterviewIQ Hackathon Team</p>
              <p className="mt-0.5 text-xs text-slate-400">Built with ❤️ for developers</p>
            </div>
          </div>
        </div>

        {/* Final CTA */}
        <div className="mx-auto mt-12 max-w-xl text-center">
          <p className="text-slate-500">
            Ready to start?{" "}
            <button
              onClick={handleGetStarted}
              className="font-semibold text-blue-600 underline-offset-2 hover:underline"
            >
              Create your free account
            </button>{" "}
            and take your first mock interview today.
          </p>
        </div>
      </section>

    </div>
  );
}
