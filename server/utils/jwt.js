const jwt = require("jsonwebtoken");

/**
 * Sign a JWT for the given payload.
 * @param {object} payload - Data to embed (e.g. { id, email, role })
 * @returns {string} Signed JWT string
 */
function signToken(payload) {
  const secret     = process.env.JWT_SECRET;
  const expiresIn  = process.env.JWT_EXPIRES_IN || "7d";

  if (!secret) throw new Error("JWT_SECRET is not defined in environment variables.");

  return jwt.sign(payload, secret, { expiresIn });
}

/**
 * Verify and decode a JWT.
 * @param {string} token
 * @returns {object} Decoded payload
 * @throws {JsonWebTokenError | TokenExpiredError}
 */
function verifyToken(token) {
  const secret = process.env.JWT_SECRET;

  if (!secret) throw new Error("JWT_SECRET is not defined in environment variables.");

  return jwt.verify(token, secret);
}

module.exports = { signToken, verifyToken };
