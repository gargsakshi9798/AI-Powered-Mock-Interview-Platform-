/**
 * Simple JSON file-based user store.
 * In production, replace this with a real database (MongoDB, PostgreSQL, etc.)
 */

const fs   = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "../data/users.json");

/** Ensure the data directory and file exist */
function ensureStore() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify([]), "utf8");
}

/** Read all users from disk */
function readAll() {
  ensureStore();
  return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
}

/** Persist users array to disk */
function writeAll(users) {
  ensureStore();
  fs.writeFileSync(DB_PATH, JSON.stringify(users, null, 2), "utf8");
}

/** Find a user by a field/value pair */
function findBy(field, value) {
  return readAll().find((u) => u[field] === value) || null;
}

/** Find a user by id */
function findById(id) {
  return findBy("id", id);
}

/** Find a user by email (case-insensitive) */
function findByEmail(email) {
  return readAll().find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
}

/** Insert a new user and return it */
function insert(user) {
  const users = readAll();
  users.push(user);
  writeAll(users);
  return user;
}

/** Update a user by id and return the updated record */
function updateById(id, patch) {
  const users = readAll();
  const idx   = users.findIndex((u) => u.id === id);
  if (idx === -1) return null;
  users[idx] = { ...users[idx], ...patch };
  writeAll(users);
  return users[idx];
}

module.exports = { findById, findByEmail, insert, updateById, readAll };
