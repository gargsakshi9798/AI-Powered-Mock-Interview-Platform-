const bcrypt = require("bcryptjs");
const jwt    = require("jsonwebtoken");
const { Users } = require("../utils/store");

function signToken(userId) {
  return jwt.sign({ id: String(userId) }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

// ─── POST /api/auth/register ──────────────────────────────────────────────────
async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ success: false, message: "Name, email, and password are required." });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: "Password must be at least 8 characters." });
    }

    const existing = await Users.findByEmail(email);
    if (existing) {
      return res.status(409).json({ success: false, message: "Email already registered." });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await Users.create({
      name:  name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role:  "candidate",
    });

    const token = signToken(user._id || user.id);
    res.status(201).json({ success: true, message: "Account created successfully.", token, user });
  } catch (err) {
    next(err);
  }
}

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required." });
    }

    const user = await Users.findByEmailWithPassword(email);
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid credentials." });
    }

    // Compare password — works for both Mongoose doc and plain JSON object
    let valid;
    if (user.comparePassword) {
      valid = await user.comparePassword(password);
    } else {
      valid = await bcrypt.compare(password, user.passwordHash);
    }

    if (!valid) {
      return res.status(401).json({ success: false, message: "Invalid credentials." });
    }

    const token = signToken(user._id || user.id);

    // Strip passwordHash before sending
    const { passwordHash, ...safeUser } = user.toJSON ? user.toJSON() : user;
    if (!safeUser.id) safeUser.id = String(safeUser._id);

    res.json({ success: true, message: "Login successful.", token, user: safeUser });
  } catch (err) {
    next(err);
  }
}

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
async function getMe(req, res) {
  res.json({ success: true, user: req.user });
}

module.exports = { register, login, getMe };
