/**
 * JSON file-based session store.
 * Stores all completed interview sessions per user.
 */

const fs   = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "../data/sessions.json");

function ensureStore() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify([]), "utf8");
}

function readAll() {
  ensureStore();
  return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
}

function writeAll(sessions) {
  ensureStore();
  fs.writeFileSync(DB_PATH, JSON.stringify(sessions, null, 2), "utf8");
}

/** Get all sessions for a specific user */
function getByUserId(userId) {
  return readAll().filter((s) => s.userId === userId);
}

/** Get all sessions (admin) */
function getAll() {
  return readAll();
}

/** Save a completed session */
function save(session) {
  const all = readAll();
  all.push(session);
  writeAll(all);
  return session;
}

/** Delete a session by id */
function deleteById(id) {
  const all = readAll().filter((s) => s.id !== id);
  writeAll(all);
}

module.exports = { getByUserId, getAll, save, deleteById };
