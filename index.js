const app = require("./src/app");
const config = require("./src/config/config");

console.log(`[CONFIG CHECK] API key loaded: ${config.weatherApiKey ? "Yes" : "No"}`);

app.listen(config.port, () => {
  console.log(`[SERVER] Server berjalan di http://localhost:${config.port}`);
});