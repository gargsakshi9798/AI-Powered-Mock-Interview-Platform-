/**
 * Universal Store Adapter
 * Automatically uses MongoDB (via Mongoose) or JSON file store.
 * Controllers import from here — never directly from Mongoose models.
 */

const { isMongoConnected } = require("./db");
const json = require("./jsonStore");
const { v4: uuidv4 } = require("uuid");

// ─── Lazy model imports (avoid circular deps) ─────────────────────────────────
function UserModel()    { return require("../models/User"); }
function SessionModel() { return require("../models/InterviewSession"); }

// ─── Helper: strip sensitive fields ──────────────────────────────────────────
function safeUser(u) {
  if (!u) return null;
  const obj = u.toJSON ? u.toJSON() : { ...u };
  delete obj.passwordHash;
  delete obj.__v;
  if (!obj.id && obj._id) obj.id = String(obj._id);
  return obj;
}

function safeSession(s) {
  if (!s) return null;
  const obj = s.toJSON ? s.toJSON() : { ...s };
  delete obj.__v;
  if (!obj.id && obj._id) obj.id = String(obj._id);
  return obj;
}

// ═══════════════════════════════════════════════════════════════════════════════
// USER STORE
// ═══════════════════════════════════════════════════════════════════════════════

const Users = {
  async findByEmail(email) {
    if (isMongoConnected()) {
      const u = await UserModel().findOne({ email: email.toLowerCase() });
      return safeUser(u);
    }
    return json.findOne("users", { email: email.toLowerCase() });
  },

  async findById(id) {
    if (isMongoConnected()) {
      const u = await UserModel().findById(id).select("-passwordHash");
      return safeUser(u);
    }
    const u = json.findById("users", id);
    if (!u) return null;
    const { passwordHash, ...safe } = u;
    return safe;
  },

  // Returns full doc including passwordHash (for auth only)
  async findByEmailWithPassword(email) {
    if (isMongoConnected()) {
      return UserModel().findOne({ email: email.toLowerCase() });
    }
    return json.findOne("users", { email: email.toLowerCase() });
  },

  async findByIdWithPassword(id) {
    if (isMongoConnected()) {
      return UserModel().findById(id);
    }
    return json.findById("users", id);
  },

  async create(data) {
    if (isMongoConnected()) {
      const u = await UserModel().create(data);
      return safeUser(u);
    }
    const doc = json.insertOne("users", { ...data, role: data.role || "candidate" });
    const { passwordHash, ...safe } = doc;
    return safe;
  },

  async findAll() {
    if (isMongoConnected()) {
      const users = await UserModel().find().select("-passwordHash").sort({ createdAt: -1 });
      return users.map(safeUser);
    }
    return json.findAll("users").map((u) => { const { passwordHash, ...s } = u; return { ...s, id: s._id }; });
  },

  async updateRole(id, role) {
    if (isMongoConnected()) {
      const u = await UserModel().findByIdAndUpdate(id, { role }, { new: true }).select("-passwordHash");
      return safeUser(u);
    }
    const u = json.updateById("users", id, { role });
    if (!u) return null;
    const { passwordHash, ...safe } = u;
    return { ...safe, id: safe._id };
  },

  async deleteById(id) {
    if (isMongoConnected()) {
      return UserModel().findByIdAndDelete(id);
    }
    return json.deleteById("users", id);
  },

  async countCandidates() {
    if (isMongoConnected()) {
      return UserModel().countDocuments({ role: "candidate" });
    }
    return json.countDocuments("users", { role: "candidate" });
  },

  async findAdminByEmail(email) {
    if (isMongoConnected()) {
      return UserModel().findOne({ email: email.toLowerCase(), role: "admin" });
    }
    return json.findOne("users", { email: email.toLowerCase(), role: "admin" });
  },

  async hasAdmin() {
    if (isMongoConnected()) {
      return UserModel().findOne({ role: "admin" });
    }
    return json.findOne("users", { role: "admin" });
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// SESSION STORE
// ═══════════════════════════════════════════════════════════════════════════════

const Sessions = {
  async create(data) {
    if (isMongoConnected()) {
      const s = await SessionModel().create(data);
      return s; // return Mongoose doc for .save() support
    }
    return json.insertOne("interview_sessions", {
      ...data,
      userId: String(data.userId),
      questions: data.questions || [],
      answers:   data.answers   || [],
      report:    data.report    || null,
    });
  },

  async findActiveByUser(userId) {
    const now = new Date();
    if (isMongoConnected()) {
      return SessionModel().findOne({
        userId,
        status: { $in: ["NOT_STARTED", "IN_PROGRESS"] },
        $or: [{ expiresAt: { $exists: false } }, { expiresAt: { $gt: now } }],
      });
    }
    // JSON store: filter out expired sessions manually
    const sessions = json.findAll("interview_sessions", {
      userId: String(userId),
      status: { $in: ["NOT_STARTED", "IN_PROGRESS"] },
    });
    return sessions.find((s) => !s.expiresAt || new Date(s.expiresAt) > now) || null;
  },

  async findById(id) {
    if (isMongoConnected()) {
      return SessionModel().findById(id);
    }
    return json.findById("interview_sessions", id);
  },

  async findByIdPopulated(id) {
    if (isMongoConnected()) {
      return SessionModel().findById(id).populate("userId", "name email");
    }
    const s = json.findById("interview_sessions", id);
    if (!s) return null;
    const user = json.findById("users", s.userId);
    return { ...s, userId: user ? { _id: user._id, name: user.name, email: user.email } : s.userId };
  },

  async save(session) {
    if (isMongoConnected()) {
      return session.save(); // Mongoose doc
    }
    // JSON store — update by _id
    return json.updateById("interview_sessions", session._id, session);
  },

  async findByUser(userId) {
    if (isMongoConnected()) {
      return SessionModel()
        .find({ userId })
        .select("-resumeText -jobDescription -questions -answers.answerText")
        .sort({ createdAt: -1 });
    }
    return json.findAll("interview_sessions", { userId: String(userId) })
      .sort?.((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) ||
      json.findAll("interview_sessions", { userId: String(userId) });
  },

  async findAll() {
    if (isMongoConnected()) {
      return SessionModel()
        .find()
        .select("-resumeText -jobDescription")
        .populate("userId", "name email role")
        .sort({ createdAt: -1 });
    }
    const sessions = json.findAll("interview_sessions");
    return sessions.map((s) => {
      const user = json.findById("users", s.userId);
      return {
        ...s,
        userId: user ? { _id: user._id, name: user.name, email: user.email, role: user.role } : { _id: s.userId },
      };
    }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async deleteById(id) {
    if (isMongoConnected()) {
      return SessionModel().findByIdAndDelete(id);
    }
    return json.deleteById("interview_sessions", id);
  },

  async deleteByUserId(userId) {
    if (isMongoConnected()) {
      return SessionModel().deleteMany({ userId });
    }
    return json.deleteMany("interview_sessions", { userId: String(userId) });
  },

  async findCompleted() {
    if (isMongoConnected()) {
      return SessionModel()
        .find({ status: { $in: ["COMPLETED", "TERMINATED"] } })
        .select("report userName createdAt userId");
    }
    return json.findAll("interview_sessions").filter(
      (s) => s.status === "COMPLETED" || s.status === "TERMINATED"
    );
  },
};

module.exports = { Users, Sessions };
