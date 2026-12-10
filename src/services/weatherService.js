const axios = require("axios");
const config = require("../config/config");
const { client: redisClient, redisReady } = require("../config/redis");

const getWeatherByCity = async (city) => {
  // Pastikan Redis sudah terhubung
  await redisReady;

  // Membuat nama kota dan Redis key yang konsisten
  const normalizedCity = city.toLowerCase().trim();
  const cacheKey = `weather:${normalizedCity}`;

  // 1. Periksa apakah data tersedia di Redis
  const cachedData = await redisClient.get(cacheKey);

  if (cachedData) {
    console.log(`[CACHE HIT] Mengambil data '${city}' dari Redis Cache`);

    return {
      isCache: true,
      data: JSON.parse(cachedData),
    };
  }

  // 2. Jika tidak tersedia, panggil Visual Crossing API
  console.log(`[CACHE MISS] Mengambil data '${city}' dari Visual Crossing API`);

  const url = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${encodeURIComponent(city)}`;

  const response = await axios.get(url, {
    params: {
      unitGroup: "metric",
      key: config.weatherApiKey,
      contentType: "json",
    },
  });

  const rawData = response.data;
  const current = rawData.currentConditions;

  const transformedData = {
    city: rawData.resolvedAddress || rawData.address,
    temperature: current.temp,
    condition: current.conditions,
    humidity: current.humidity,
    windSpeed: current.windspeed,
    description: rawData.description,
  };

  // 3. Simpan hasil ke Redis dalam format JSON String
  await redisClient.set(cacheKey, JSON.stringify(transformedData), {
    EX: config.cacheTtl,
  });

  console.log(
    `[REDIS] Data '${cacheKey}' disimpan dengan TTL: ${config.cacheTtl} detik`,
  );

  return {
    isCache: false,
    data: transformedData,
  };
};

module.exports = {
  getWeatherByCity,
};
