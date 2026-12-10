const rateLimit = require("express-rate-limit");

const limiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      error: true,
      message: "Terlalu banyak permintaan. Silakan coba lagi setelah 1 menit."
    });
  }
});

module.exports = limiter;
