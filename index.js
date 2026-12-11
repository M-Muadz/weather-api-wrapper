const app = require("./src/app");
const config = require("./src/config/config");
const { client: redisClient } = require("./src/config/redis");

const PORT = config.port;

// Menjalankan server HTTP
const server = app.listen(PORT, () => {
  console.log(`[SERVER] Server berjalan di port ${PORT}`);
});

// Fungsi Graceful Shutdown
const gracefulShutdown = (signal) => {
  console.log(
    `[SHUTDOWN] Menerima sinyal ${signal}. Memulai graceful shutdown...`
  );

  // Pengaman jika proses shutdown terlalu lama
  const forceExit = setTimeout(() => {
    console.error("[SHUTDOWN] Waktu shutdown habis. Memaksa proses berhenti.");
    process.exit(1);
  }, 10000);

  forceExit.unref();

  // Berhenti menerima request baru dan tunggu request aktif selesai
  server.close(async (error) => {
    if (error) {
      console.error("[SHUTDOWN ERROR] Gagal menutup server:", error.message);
      process.exit(1);
    }

    console.log("[SERVER] Server HTTP berhasil ditutup.");

    try {
      // Tutup Redis jika koneksinya masih terbuka
      if (redisClient.isOpen) {
        await redisClient.quit();
        console.log("[REDIS] Koneksi Redis berhasil ditutup.");
      } else {
        console.log("[REDIS] Koneksi Redis sudah tertutup.");
      }

      clearTimeout(forceExit);
      process.exit(0);
    } catch (error) {
      console.error(
        "[SHUTDOWN ERROR] Gagal menutup koneksi Redis:",
        error.message
      );

      process.exit(1);
    }
  });
};

// Menangani sinyal penghentian proses
process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
