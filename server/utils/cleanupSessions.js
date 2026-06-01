/**
 * Cleanup stale IN_PROGRESS sessions on server startup.
 * Any session that was IN_PROGRESS when the server last died gets TERMINATED.
 * This prevents perpetual 409 conflicts after a server restart.
 *
 * Rationale: if the server restarted, no session can be genuinely "live" —
 * the client's timer has already run out and the WebSocket/connection is gone.
 * Better to let users start fresh than to be stuck in a 409 loop.
 */

const { isMongoConnected } = require("./db");
const json = require("./jsonStore");

function SessionModel() { return require("../models/InterviewSession"); }

async function cleanupStaleSessions() {
  const now = new Date();

  if (isMongoConnected()) {
    // MongoDB: terminate ALL active sessions — server restart = no live sessions
    try {
      const result = await SessionModel().updateMany(
        { status: { $in: ["IN_PROGRESS", "NOT_STARTED"] } },
        { $set: { status: "TERMINATED", endTime: now } }
      );
      if (result.modifiedCount > 0) {
        console.log(`[Cleanup] Terminated ${result.modifiedCount} stale IN_PROGRESS session(s) from previous run.`);
      }
    } catch (err) {
      console.warn("[Cleanup] Could not clean stale sessions:", err.message);
    }
  } else {
    // JSON store: same logic, update in-file
    try {
      const sessions = json.findAll("interview_sessions");
      let count = 0;
      for (const s of sessions) {
        if (s.status === "IN_PROGRESS" || s.status === "NOT_STARTED") {
          json.updateById("interview_sessions", s._id, {
            status:  "TERMINATED",
            endTime: now.toISOString(),
          });
          count++;
        }
      }
      if (count > 0) {
        console.log(`[Cleanup] Terminated ${count} stale session(s) in JSON store from previous run.`);
      }
    } catch (err) {
      console.warn("[Cleanup] JSON store cleanup failed:", err.message);
    }
  }
}

module.exports = { cleanupStaleSessions };
