const { createClient } = require("redis");
const config = require("./config");

const client = createClient({
  url: config.redisUrl,
});

client.on("error", (err) => {
  console.error("[REDIS ERROR]", err.message);
});

client.on("connect", () => {
  console.log("[REDIS] Terhubung ke Redis Server.");
});

// Hubungkan client ke Redis
const redisReady = client.connect().catch((err) => {
  console.error("[REDIS CONNECT ERROR]", err.message);
  throw err;
});

module.exports = {
  client,
  redisReady,
};
