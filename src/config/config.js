require("dotenv").config();

const config = {
  port: process.env.PORT || 3000,
  weatherApiKey: process.env.WEATHER_API_KEY,
  redisUrl: process.env.REDIS_URL || "redis://localhost:6379",
  cacheTtl: parseInt(process.env.CACHE_TTL, 10) || 43200
};

module.exports = config;
