const rateLimit = require("express-rate-limit");

/** General API limiter */
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max:      100,
  standardHeaders: true,
  legacyHeaders:   false,
  message: { success: false, message: "Too many requests. Please try again later." },
});

/** Auth endpoints — stricter */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      10,
  standardHeaders: true,
  legacyHeaders:   false,
  message: { success: false, message: "Too many auth attempts. Please try again in 15 minutes." },
});

/** Interview endpoints — prevent AI abuse */
const interviewLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max:      20,
  standardHeaders: true,
  legacyHeaders:   false,
  message: { success: false, message: "Too many interview requests. Slow down." },
});

module.exports = { generalLimiter, authLimiter, interviewLimiter };
