// ── dotenv MUST be first ──────────────────────────────────────────────────────
const dotenv = require("dotenv");
dotenv.config();

const express        = require("express");
const helmet         = require("helmet");
const cors           = require("cors");
const { connectDB }  = require("./utils/db");
const { seedAdmin }  = require("./utils/seedAdmin");
const { cleanupStaleSessions } = require("./utils/cleanupSessions");
const errorHandler   = require("./middleware/errorHandler");
const { generalLimiter } = require("./middleware/rateLimiter");

const authRoutes      = require("./routes/authRoutes");
const interviewRoutes = require("./routes/interviewRoutes");
const sessionRoutes   = require("./routes/sessionRoutes");
const practiceRoutes  = require("./routes/practiceRoutes");
const parseRoutes     = require("./routes/parseRoutes");

const app = express();

// ─── Prevent unhandled rejections / exceptions from killing the process ───────
process.on("unhandledRejection", (reason) => {
  console.error("[UNHANDLED REJECTION]", reason);
});
process.on("uncaughtException", (err) => {
  console.error("[UNCAUGHT EXCEPTION]", err.message);
  // Don't exit — keep the server alive
});

// ─── Security middleware ──────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin:      process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
  methods:     ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
}));

// ─── Body parsing ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));

// ─── General rate limit ───────────────────────────────────────────────────────
app.use(generalLimiter);

// ─── Health check ─────────────────────────────────────────────────────────────
app.get("/", (_req, res) => {
  res.json({ success: true, message: "InterviewIQ API is running.", version: "2.0.0" });
});

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use("/api/auth",      authRoutes);
app.use("/api/interview", interviewRoutes);
app.use("/api/sessions",  sessionRoutes);
app.use("/api/practice",  practiceRoutes);
app.use("/api/parse",     parseRoutes);

// ─── 404 ──────────────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: "Route not found." });
});

// ─── Global error handler ─────────────────────────────────────────────────────
app.use(errorHandler);

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await connectDB();
    await seedAdmin();
    await cleanupStaleSessions();
    app.listen(PORT, () => {
      console.log(`\n✅ InterviewIQ server running on port ${PORT}`);
      console.log(`   Admin → ${process.env.ADMIN_EMAIL} / ${process.env.ADMIN_PASSWORD}`);
      console.log(`   MongoDB → ${process.env.MONGO_URI}\n`);
    });
  } catch (err) {
    console.error("❌ Server failed to start:", err.message);
    process.exit(1);
  }
}

start();
