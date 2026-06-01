const express = require("express");
const {
  getMySessions, getAllSessions, deleteSession,
  getAdminStats, getAllUsers, updateUserRole, deleteUser,
} = require("../controllers/sessionController");
const { authenticate, requireAdmin } = require("../middleware/authenticate");

const router = express.Router();

router.use(authenticate);

// ── Candidate ─────────────────────────────────────────────────────────────────
router.get("/mine", getMySessions);

// ── Admin ─────────────────────────────────────────────────────────────────────
router.get("/all",                          requireAdmin, getAllSessions);
router.delete("/:id",                       requireAdmin, deleteSession);
router.get("/admin/stats",                  requireAdmin, getAdminStats);
router.get("/admin/users",                  requireAdmin, getAllUsers);
router.patch("/admin/users/:id/role",       requireAdmin, updateUserRole);
router.delete("/admin/users/:id",           requireAdmin, deleteUser);

module.exports = router;
