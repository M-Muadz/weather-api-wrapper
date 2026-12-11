const express = require("express");
const helmet = require("helmet");
const cors = require("cors");

const weatherRoutes = require("./routes/weatherRoutes");
const rateLimiter = require("./middleware/rateLimiter");
const { client: redisClient, redisReady } = require("./config/redis");

const app = express();

app.set("trust proxy", 1);

app.use(helmet());

app.use(cors({
  origin: "*",
  methods: ["GET"]
}));

app.use(express.json());
app.use(rateLimiter);

// Basic Health Check
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Weather API is running"
  });
});

// Deep Health Check
app.get("/health", async (req, res) => {
  try {
    await redisReady;

    const redisPing = await redisClient.ping();
    const isRedisHealthy = redisPing === "PONG";

    if (isRedisHealthy) {
      return res.status(200).json({
        status: "healthy",
        timestamp: new Date().toISOString(),
        uptime: Math.floor(process.uptime()),
        redis: "connected"
      });
    }

    return res.status(503).json({
      status: "unhealthy",
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      redis: "disconnected"
    });

  } catch (error) {
    return res.status(503).json({
      status: "unhealthy",
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      redis: "disconnected",
      error: error.message
    });
  }
});

// Weather Routes
app.use("/weather", weatherRoutes);

module.exports = app;
