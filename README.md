# Live Deployment

**Base URL:** https://weather-api-wrapper-amber.vercel.app/

**Health Check:** https://weather-api-wrapper-amber.vercel.app/health

**Sample Weather Endpoint:** https://weather-api-wrapper-amber.vercel.app/weather/Jakarta

# Weather API Wrapper Service

REST API berbasis Node.js dan Express.js yang terintegrasi dengan Visual Crossing Weather API. Aplikasi ini mengambil data cuaca berdasarkan nama kota, melakukan transformasi data menjadi JSON sederhana, serta menggunakan Redis untuk caching dan Express Rate Limit untuk membatasi jumlah request.

## Fitur Utama

- **Weather Data Wrapping:** Mengambil data cuaca dari Visual Crossing API dan mengubahnya menjadi respons JSON yang lebih ringkas.
- **Redis Caching:** Menyimpan hasil response cuaca ke Redis agar request berikutnya lebih cepat.
- **Cache Status Monitoring:** Menampilkan status cache melalui header `X-Cache` dengan nilai `HIT` atau `MISS`.
- **Security & Rate Limiting:** Membatasi jumlah request menggunakan Express Rate Limit.
- **Input Validation:** Memvalidasi nama kota sebelum melakukan request ke API eksternal.
- **Error Handling:** Menangani error secara terstruktur menggunakan HTTP status code.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **HTTP Client:** Axios
- **External API:** Visual Crossing Weather API
- **In-Memory Store:** Redis (via Docker)
- **Rate Limiting:** express-rate-limit
- **Environment Management:** dotenv

## Prasyarat Sistem

Pastikan software berikut sudah terinstal:

- Node.js (versi 18 atau lebih baru)
- npm (Node Package Manager)
- Docker Desktop
- Git

## Panduan Instalasi Lokal

### 1. Clone Repository

```bash
git clone https://github.com/M-Muadz/weather-api-wrapper.git
cd weather-api-wrapper
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Konfigurasi Environment Variables

Buat file `.env` di root folder proyek berdasarkan `.env.example`.

Isi konfigurasi:

```env
PORT=3000
WEATHER_API_KEY=MASUKKAN_API_KEY_KAMU
REDIS_URL=redis://localhost:6379
CACHE_TTL=43200
```

Ganti `MASUKKAN_API_KEY_KAMU` dengan API Key Visual Crossing milikmu.

**Penting:** Jangan pernah mengunggah file `.env` yang berisi API Key asli ke GitHub.

### 4. Jalankan Redis Container

```bash
docker run -d --name redis-weather -p 6379:6379 redis:alpine
```

Jika container sudah pernah dibuat sebelumnya, jalankan:

```bash
docker start redis-weather
```

Pastikan Redis berjalan:

```bash
docker exec -it redis-weather redis-cli ping
```

Output yang diharapkan:

```text
PONG
```

### 5. Jalankan Application Server

```bash
npm start
```

Server berjalan pada:

```text
http://localhost:3000
```

## Dokumentasi Endpoint API

### 1. Health Check

Memeriksa apakah server API berjalan.

- **Method:** GET
- **URL:** `/`

Response `200 OK`:

```json
{
  "message": "Weather API is running"
}
```

### 2. Get Weather by City

Mengambil data cuaca berdasarkan nama kota.

- **Method:** GET
- **URL:** `/weather/:city`
- **Example:** `/weather/Jakarta`

Header Response:

- `X-Cache: MISS` — Data diambil dari Visual Crossing API.
- `X-Cache: HIT` — Data diambil dari Redis Cache.

Response `200 OK`:

```json
{
  "city": "Jakarta",
  "temperature": 30.2,
  "condition": "Partly Cloudy",
  "humidity": 74.5,
  "windSpeed": 11.2
}
```

Nilai di atas merupakan contoh ilustrasi, bukan data cuaca langsung.

### Error Response 400 Bad Request

Terjadi ketika format nama kota tidak valid.

```json
{
  "error": true,
  "message": "Format nama kota tidak valid..."
}
```

### Error Response 404 Not Found

Terjadi ketika kota tidak ditemukan.

```json
{
  "error": true,
  "message": "Kota 'xyz' tidak ditemukan"
}
```

## Rate Limiting

Aplikasi membatasi request untuk mencegah penyalahgunaan API.

Konfigurasi default:

- **Window:** 15 menit
- **Maximum Requests:** 100 request

Jika batas terlampaui, server mengembalikan HTTP `429 Too Many Requests`.

## Cache Configuration

Aplikasi menggunakan Redis untuk menyimpan data cuaca sementara.

Konfigurasi TTL default adalah 43200 detik atau 12 jam.

Cache akan kedaluwarsa secara otomatis setelah waktu tersebut habis.

## Author

Weather API Wrapper Service

Developed as a Node.js backend learning project.
