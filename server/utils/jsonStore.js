/**
 * JSON File Store — lightweight Mongoose-like interface.
 * Used when MongoDB is not available (development / no-DB mode).
 * Stores data in server/data/*.json files.
 */

const fs   = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

const DATA_DIR = path.join(__dirname, "../data");

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function filePath(collection) {
  return path.join(DATA_DIR, `${collection}.json`);
}

function readCollection(collection) {
  ensureDir();
  const fp = filePath(collection);
  if (!fs.existsSync(fp)) return [];
  try { return JSON.parse(fs.readFileSync(fp, "utf8")); }
  catch { return []; }
}

function writeCollection(collection, data) {
  ensureDir();
  fs.writeFileSync(filePath(collection), JSON.stringify(data, null, 2), "utf8");
}

// ─── Generic CRUD ─────────────────────────────────────────────────────────────

function findAll(collection, filter = {}) {
  const docs = readCollection(collection);
  return docs.filter((doc) =>
    Object.entries(filter).every(([k, v]) => {
      if (v && typeof v === "object" && v.$in) return v.$in.includes(doc[k]);
      if (v && typeof v === "object" && v.$nin) return !v.$nin.includes(doc[k]);
      return doc[k] === v;
    })
  );
}

function findOne(collection, filter = {}) {
  return findAll(collection, filter)[0] || null;
}

function findById(collection, id) {
  return readCollection(collection).find((d) => d._id === id || d.id === id) || null;
}

function insertOne(collection, doc) {
  const docs = readCollection(collection);
  const newDoc = { _id: uuidv4(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), ...doc };
  docs.push(newDoc);
  writeCollection(collection, docs);
  return newDoc;
}

function updateById(collection, id, updates) {
  const docs = readCollection(collection);
  const idx  = docs.findIndex((d) => d._id === id || d.id === id);
  if (idx === -1) return null;
  docs[idx] = { ...docs[idx], ...updates, updatedAt: new Date().toISOString() };
  writeCollection(collection, docs);
  return docs[idx];
}

function deleteById(collection, id) {
  const docs    = readCollection(collection);
  const filtered = docs.filter((d) => d._id !== id && d.id !== id);
  writeCollection(collection, filtered);
  return docs.length !== filtered.length;
}

function deleteMany(collection, filter = {}) {
  const docs    = readCollection(collection);
  const filtered = docs.filter((doc) =>
    !Object.entries(filter).every(([k, v]) => doc[k] === v)
  );
  writeCollection(collection, filtered);
}

function countDocuments(collection, filter = {}) {
  return findAll(collection, filter).length;
}

module.exports = {
  findAll, findOne, findById,
  insertOne, updateById,
  deleteById, deleteMany,
  countDocuments,
};
