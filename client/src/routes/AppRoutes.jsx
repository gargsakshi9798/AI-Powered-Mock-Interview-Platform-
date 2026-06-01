import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import AdminLayout from "../components/layout/AdminLayout";
import ProtectedRoute from "../components/common/ProtectedRoute";

// Public
import Home     from "../pages/public/Home";
import Login    from "../pages/public/Login";
import Register from "../pages/public/Register";

// Candidate
import CandidateDashboard from "../pages/candidate/CandidateDashboard";
import NewInterview       from "../pages/candidate/NewInterview";
import LiveInterview      from "../pages/candidate/LiveInterview";
import InterviewHistory   from "../pages/candidate/InterviewHistory";
import Reports            from "../pages/candidate/Reports";
import ScorecardPage      from "../pages/candidate/ScorecardPage";
import PracticeMode       from "../pages/candidate/PracticeMode";

// Admin
import AdminDashboard  from "../pages/admin/AdminDashboard";
import AdminUsers      from "../pages/admin/AdminUsers";
import AdminSessions   from "../pages/admin/AdminSessions";
import AdminReports    from "../pages/admin/AdminReports";
import AdminAnalytics  from "../pages/admin/AdminAnalytics";
import AdminSettings   from "../pages/admin/AdminSettings";
import AdminPlaceholder from "../pages/admin/AdminPlaceholder";

const C = (role, el) => <ProtectedRoute role={role}>{el}</ProtectedRoute>;

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>

        {/* ── Public ──────────────────────────────────────────────────── */}
        <Route path="/"          element={<Home />} />
        <Route path="/login"     element={<Login />} />
        <Route path="/register"  element={<Register />} />
        <Route path="/features"     element={<Navigate to="/" replace />} />
        <Route path="/how-it-works" element={<Navigate to="/" replace />} />
        <Route path="/demo"         element={<Navigate to="/" replace />} />
        <Route path="/contact"      element={<Navigate to="/" replace />} />

        {/* ── Candidate ───────────────────────────────────────────────── */}
        <Route path="/candidate/dashboard"       element={C("candidate", <CandidateDashboard />)} />
        <Route path="/candidate/interview/new"   element={C("candidate", <NewInterview />)} />
        <Route path="/candidate/interview/live"  element={C("candidate", <LiveInterview />)} />
        <Route path="/candidate/history"         element={C("candidate", <InterviewHistory />)} />
        <Route path="/candidate/reports"         element={C("candidate", <Reports />)} />
        <Route path="/candidate/scorecard"       element={C("candidate", <ScorecardPage />)} />
        <Route path="/candidate/practice"        element={C("candidate", <PracticeMode />)} />

        {/* ── Fallback ────────────────────────────────────────────────── */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Route>

      {/* ── Admin (dedicated sidebar layout) ────────────────────────── */}
      <Route element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
        <Route path="/admin/dashboard"     element={<AdminDashboard />} />
        <Route path="/admin/users"         element={<AdminUsers />} />
        <Route path="/admin/interviews"    element={<AdminSessions />} />
        <Route path="/admin/reports"       element={<AdminReports />} />
        <Route path="/admin/analytics"     element={<AdminAnalytics />} />
        <Route path="/admin/settings"      element={<AdminSettings />} />
        <Route path="/admin/scorecards"    element={<AdminPlaceholder title="Scorecards" />} />
        <Route path="/admin/question-bank" element={<AdminPlaceholder title="Question Bank" />} />
      </Route>

    </Routes>
  );
}
