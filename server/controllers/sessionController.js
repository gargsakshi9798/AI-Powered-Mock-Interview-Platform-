const { Users, Sessions } = require("../utils/store");

// ─── Candidate: GET /api/sessions/mine ───────────────────────────────────────
async function getMySessions(req, res, next) {
  try {
    const uid      = String(req.user._id || req.user.id);
    const sessions = await Sessions.findByUser(uid);
    res.json({ success: true, sessions });
  } catch (err) { next(err); }
}

// ─── Admin: GET /api/sessions/all ────────────────────────────────────────────
async function getAllSessions(req, res, next) {
  try {
    const sessions = await Sessions.findAll();
    const shaped   = sessions.map((s) => ({
      id:             String(s._id || s.id),
      userId:         String(s.userId?._id || s.userId),
      userName:       s.userName,
      userEmail:      s.userId?.email || null,
      targetRole:     s.targetRole,
      status:         s.status,
      score:          s.report?.finalScore ?? null,
      category:       s.report?.category   ?? null,
      questionsCount: s.answers?.length    ?? 0,
      startTime:      s.startTime,
      endTime:        s.endTime,
      createdAt:      s.createdAt,
      report:         s.report,
    }));
    res.json({ success: true, sessions: shaped });
  } catch (err) { next(err); }
}

// ─── Admin: DELETE /api/sessions/:id ─────────────────────────────────────────
async function deleteSession(req, res, next) {
  try {
    const deleted = await Sessions.deleteById(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: "Session not found." });
    res.json({ success: true, message: "Session deleted." });
  } catch (err) { next(err); }
}

// ─── Admin: GET /api/sessions/admin/stats ────────────────────────────────────
async function getAdminStats(req, res, next) {
  try {
    const [totalUsers, sessions] = await Promise.all([
      Users.countCandidates(),
      Sessions.findCompleted(),
    ]);

    const totalSessions = sessions.length;
    const scores        = sessions.map((s) => s.report?.finalScore ?? 0).filter(Boolean);
    const avgScore      = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const strongCount   = sessions.filter((s) => (s.report?.finalScore ?? 0) >= 75).length;
    const avgCount      = sessions.filter((s) => { const sc = s.report?.finalScore ?? 0; return sc >= 45 && sc < 75; }).length;
    const weakCount     = sessions.filter((s) => (s.report?.finalScore ?? 0) < 45).length;

    // Last 7 days trend
    const trend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      trend.push({
        date:     d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
        sessions: sessions.filter((s) => new Date(s.createdAt).toDateString() === d.toDateString()).length,
      });
    }

    // Top candidates
    const map = {};
    sessions.forEach((s) => {
      const n = s.userName;
      if (!map[n]) map[n] = { name: n, sessions: 0, total: 0 };
      map[n].sessions++;
      map[n].total += s.report?.finalScore ?? 0;
    });
    const topCandidates = Object.values(map)
      .map((c) => ({ name: c.name, sessions: c.sessions, avgScore: Math.round(c.total / c.sessions) }))
      .sort((a, b) => b.sessions - a.sessions)
      .slice(0, 5);

    res.json({ success: true, stats: { totalUsers, totalSessions, avgScore, strongCount, avgCount, weakCount, trend, topCandidates } });
  } catch (err) { next(err); }
}

// ─── Admin: GET /api/sessions/admin/users ────────────────────────────────────
async function getAllUsers(req, res, next) {
  try {
    const users = await Users.findAll();
    res.json({ success: true, users });
  } catch (err) { next(err); }
}

// ─── Admin: PATCH /api/sessions/admin/users/:id/role ─────────────────────────
async function updateUserRole(req, res, next) {
  try {
    const { role } = req.body;
    if (!["candidate", "admin"].includes(role)) {
      return res.status(400).json({ success: false, message: "Invalid role." });
    }
    const user = await Users.updateRole(req.params.id, role);
    if (!user) return res.status(404).json({ success: false, message: "User not found." });
    res.json({ success: true, user });
  } catch (err) { next(err); }
}

// ─── Admin: DELETE /api/sessions/admin/users/:id ─────────────────────────────
async function deleteUser(req, res, next) {
  try {
    const deleted = await Users.deleteById(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: "User not found." });
    await Sessions.deleteByUserId(req.params.id);
    res.json({ success: true, message: "User and sessions deleted." });
  } catch (err) { next(err); }
}

module.exports = { getMySessions, getAllSessions, deleteSession, getAdminStats, getAllUsers, updateUserRole, deleteUser };
