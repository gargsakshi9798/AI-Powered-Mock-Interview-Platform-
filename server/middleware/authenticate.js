const jwt = require("jsonwebtoken");
const { Users } = require("../utils/store");

async function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "No token provided." });
  }

  const token = header.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user    = await Users.findById(decoded.id);
    if (!user) return res.status(401).json({ success: false, message: "User not found." });

    req.user = user;
    next();
  } catch (err) {
    const msg = err.name === "TokenExpiredError" ? "Token expired." : "Invalid token.";
    return res.status(401).json({ success: false, message: msg });
  }
}

function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ success: false, message: "Admin access required." });
  }
  next();
}

async function optionalAuth(req, _res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return next();
  try {
    const decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
    const user    = await Users.findById(decoded.id);
    if (user) req.user = user;
  } catch { /* ignore */ }
  next();
}

module.exports = { authenticate, requireAdmin, optionalAuth };
