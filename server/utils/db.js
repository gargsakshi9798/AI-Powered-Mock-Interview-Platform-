/**
 * DB connection — tries MongoDB first, falls back to JSON file store.
 * This lets the app run without MongoDB installed locally.
 */

const mongoose = require("mongoose");

let usingMongo = false;

async function connectDB() {
  const uri = process.env.MONGO_URI;

  // If no URI or explicitly set to "json", skip MongoDB
  if (!uri || uri === "json") {
    console.log("[DB] No MONGO_URI set — using JSON file store (development mode).");
    return;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 });
    usingMongo = true;
    console.log(`[DB] ✅ MongoDB connected: ${mongoose.connection.host}`);
  } catch (err) {
    console.warn(`[DB] ⚠️  MongoDB unavailable (${err.message})`);
    console.warn("[DB] Falling back to JSON file store. Set MONGO_URI to a MongoDB Atlas URI for production.");
    usingMongo = false;
  }
}

function isMongoConnected() {
  return usingMongo && mongoose.connection.readyState === 1;
}

module.exports = { connectDB, isMongoConnected };
