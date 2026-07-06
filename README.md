# Travel Journal System

Aplikasi web fullstack untuk mendokumentasikan pengalaman perjalanan pribadi, mengelola destinasi trip, dan melacak statistik perjalanan.

## Informasi Proyek

- **Nama Mahasiswa**: Hizkia Reinaldy
- **NIM**: 24110400036
- **Judul Proyek**: Sistem Jurnal Perjalanan & Travel Tracking Berbasis Web

---

## Tech Stack

### Backend
- **Runtime**: Node.js + Express.js
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Auth**: JWT (jsonwebtoken + bcryptjs)
- **Upload Gambar**: Cloudinary + Multer
- **Logging**: Winston + winston-daily-rotate-file
- **Dokumentasi API**: Swagger / OpenAPI (`swagger-jsdoc` + `swagger-ui-express`)
- **Caching**: Redis (fallback ke in-memory jika Redis tidak tersedia)
- **Rate Limiting**: express-rate-limit + rate-limit-redis
- **Validasi**: express-validator + Zod
- **Security**: Helmet, xss-clean, CORS

### Frontend
- **Framework**: React 18 + Vite
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **State Management**: React Context API
- **Notifikasi**: React Toastify
- **Tanggal**: date-fns
- **Testing**: Vitest + React Testing Library

---

## Fitur Utama

- **Autentikasi**: Register & login dengan JWT, token disimpan di localStorage
- **Manajemen Trip**: CRUD trip perjalanan dengan filter lokasi & tanggal
- **Destinasi**: Tambah destinasi ke setiap trip
- **Galeri Foto**: Upload foto ke Cloudinary per trip
- **Bucket List**: Daftar destinasi impian dengan proteksi duplikasi
- **Dashboard Statistik**: Ringkasan total trip, destinasi, foto, lokasi unik, dan trip terbaru
- **Pagination**: Semua endpoint list mendukung pagination
- **Caching**: Cache respons dengan Redis / in-memory untuk performa
- **Dokumentasi API**: Swagger UI interaktif di `/api-docs`
- **Code Splitting**: Lazy loading halaman untuk bundle yang optimal

---

## Struktur Proyek

```
UAS_PROJECT_WADV1/
├── .env                        # Environment variables root (opsional)
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Definisi model database
│   │   └── seed.js             # Data awal (seeder)
│   ├── src/
│   │   ├── config/
│   │   │   ├── cache.js        # Inisialisasi Redis / memory cache
│   │   │   ├── database.js     # Prisma client instance
│   │   │   ├── dbOptimization.js
│   │   │   ├── env.js          # Validasi env dengan Zod
│   │   │   ├── logger.js       # Winston logger
│   │   │   └── swagger.js      # Konfigurasi Swagger
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── bucketListController.js
│   │   │   ├── cacheController.js
│   │   │   ├── destinationController.js
│   │   │   ├── photoController.js
│   │   │   ├── statsController.js
│   │   │   └── tripController.js
│   │   ├── middlewares/
│   │   │   ├── auth.js         # JWT auth middleware
│   │   │   ├── errorHandler.js
│   │   │   ├── rateLimiter.js
│   │   │   └── validator.js
│   │   ├── routes/
│   │   │   ├── index.js        # Mount /v1
│   │   │   └── v1/
│   │   │       ├── index.js
│   │   │       ├── auth.js
│   │   │       ├── trips.js
│   │   │       ├── destinations.js
│   │   │       ├── photos.js
│   │   │       ├── bucketList.js
│   │   │       ├── stats.js
│   │   │       └── cache.js
│   │   ├── utils/
│   │   │   ├── cloudinary.js
│   │   │   ├── errors.js
│   │   │   ├── pagination.js
│   │   │   ├── response.js
│   │   │   └── validators.js
│   │   └── server.js
│   ├── __tests__/
│   ├── .env.example
│   ├── jest.config.js
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── LoadingSpinner.jsx
    │   │   ├── Modal.jsx
    │   │   ├── Navbar.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── context/
    │   │   ├── AuthContext.jsx
    │   │   └── NotificationContext.jsx
    │   ├── pages/
    │   │   ├── BucketList.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── TripDetail.jsx
    │   │   ├── TripForm.jsx
    │   │   └── TripList.jsx
    │   ├── services/
    │   │   ├── api.js           # Axios instance + interceptors
    │   │   ├── authService.js
    │   │   ├── bucketListService.js
    │   │   ├── destinationService.js
    │   │   ├── errorHandler.js
    │   │   ├── photoService.js
    │   │   ├── statsService.js
    │   │   └── tripService.js
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── .env.example
    ├── vite.config.js
    └── package.json
```

---

## Prasyarat

- Node.js v16 atau lebih tinggi
- PostgreSQL v12 atau lebih tinggi
- npm
- (Opsional) Redis — jika tidak tersedia, backend otomatis fallback ke in-memory cache

---

## Setup Backend

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Konfigurasi Environment Variables

Salin `.env.example` ke `.env`:

```bash
cp .env.example .env
```

Isi nilai yang diperlukan:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/travel_journal?schema=public"

# JWT
JWT_SECRET="your-super-secret-jwt-key-min-32-characters"
JWT_EXPIRES_IN="7d"

# Cloudinary (untuk upload foto)
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"

# Server
PORT=5001
NODE_ENV="development"

# Redis (opsional)
REDIS_HOST="localhost"
REDIS_PORT="6379"
```

> **Catatan**: `PORT=5001` adalah nilai yang digunakan di proyek ini.

### 3. Buat Database PostgreSQL

```sql
CREATE DATABASE travel_journal;
```

### 4. Jalankan Prisma Migrations

```bash
npx prisma migrate dev --name init
```

### 5. (Opsional) Seed Data Awal

```bash
npm run seed
```

Membuat user uji: `test@example.com` / `password123` beserta sample data.

### 6. Jalankan Backend

```bash
# Development (dengan hot-reload)
npm run dev

# Production
npm start
```

Backend berjalan di: **`http://localhost:5001`**

Swagger API Docs: **`http://localhost:5001/api-docs`**

### 7. Jalankan Backend Tests

```bash
npm test
npm run test:coverage
```

---

## Setup Frontend

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Konfigurasi Environment Variables

Salin `.env.example` ke `.env`:

```bash
cp .env.example .env
```

### 3. Jalankan Frontend

```bash
npm run dev
```

Frontend berjalan di: **`http://localhost:3000`**

### 4. Build Production

```bash
npm run build
```

### 5. Jalankan Frontend Tests

```bash
npm test
npm run test:ui
npm run test:coverage
```

---

## Dokumentasi API

Base URL: `http://localhost:5001/api/v1`

Semua endpoint kecuali `/auth` memerlukan header:
```
Authorization: Bearer <token>
```

### Auth Endpoints

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| POST | `/auth/register` | Registrasi user baru |
| POST | `/auth/login` | Login dan dapatkan token |

**Register / Login Response:**
```json
{
  "success": true,
  "data": { "user": { "id", "email", "name" }, "token": "..." },
  "message": "..."
}
```

### Trip Endpoints (Protected)

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/trips` | Ambil semua trip (pagination + filter) |
| GET | `/trips/:id` | Ambil detail trip |
| POST | `/trips` | Buat trip baru |
| PATCH | `/trips/:id` | Update trip |
| DELETE | `/trips/:id` | Hapus trip |

**Query params GET /trips**: `page`, `limit`, `location`, `startDate`, `endDate`

**Body POST/PATCH /trips**: `title`*, `startDate`* (ISO8601), `location`*, `description`, `endDate`

### Destination Endpoints (Protected)

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/destinations/trips/:tripId` | Ambil destinasi suatu trip |
| POST | `/destinations/trips/:tripId` | Tambah destinasi ke trip |
| PATCH | `/destinations/:id` | Update destinasi |
| DELETE | `/destinations/:id` | Hapus destinasi |

### Photo Endpoints (Protected)

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| POST | `/photos/trips/:tripId` | Upload foto (multipart/form-data, field: `photo`) |
| GET | `/photos/trips/:tripId` | Ambil foto suatu trip |
| DELETE | `/photos/:id` | Hapus foto |

### Bucket List Endpoints (Protected)

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/bucket-list` | Ambil bucket list user |
| POST | `/bucket-list` | Tambah item (duplikasi dicegah) |
| DELETE | `/bucket-list/:id` | Hapus item |

### Statistics Endpoints (Protected)

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/stats/summary` | Ringkasan statistik perjalanan |

**Response GET /stats/summary:**
```json
{
  "success": true,
  "data": {
    "totalTrips": 5,
    "totalDestinations": 12,
    "totalPhotos": 30,
    "totalBucketList": 8,
    "uniqueLocations": 4,
    "recentTrips": [...]
  }
}
```

### Response Format

**Success:**
```json
{ "success": true, "data": ..., "message": "..." }
```

**Error:**
```json
{ "success": false, "message": "...", "errors": [] }
```

**HTTP Status Codes:**
- `200` OK, `201` Created
- `400` Validation Error, `401` Unauthorized
- `403` Forbidden, `404` Not Found
- `409` Conflict (duplikasi), `500` Server Error

---

## Database Schema

### User
| Field | Type | Keterangan |
|-------|------|-----------|
| id | UUID | Primary key |
| email | String | Unique |
| password | String | Hashed bcrypt |
| name | String | |
| createdAt / updatedAt | DateTime | |

### Trip
| Field | Type | Keterangan |
|-------|------|-----------|
| id | UUID | |
| title | String | |
| description | String? | Opsional |
| startDate | DateTime | |
| endDate | DateTime? | Opsional |
| location | String | |
| userId | UUID | FK → User |

### Destination
| Field | Type | Keterangan |
|-------|------|-----------|
| id | UUID | |
| name | String | |
| description | String? | |
| tripId | UUID | FK → Trip (cascade delete) |

### BucketList
| Field | Type | Keterangan |
|-------|------|-----------|
| id | UUID | |
| name | String | |
| description | String? | |
| userId | UUID | FK → User (cascade delete) |
| | | Unique(userId, name) |

### Photo
| Field | Type | Keterangan |
|-------|------|-----------|
| id | UUID | |
| url | String | URL Cloudinary |
| caption | String? | |
| tripId | UUID | FK → Trip (cascade delete) |

---

## Fitur Keamanan

- Password di-hash dengan **bcryptjs** (salt rounds: 10)
- Autentikasi via **JWT** di semua protected routes
- Validasi input dengan **express-validator** + **Zod**
- **CORS** dikonfigurasi whitelist origin
- **Helmet** untuk security headers HTTP
- **xss-clean** untuk sanitasi input XSS
- **Rate limiting** per IP (Redis / in-memory fallback)
- **Prisma ORM** mencegah SQL injection
- Validasi environment variables saat startup

---

## Cloudinary Setup

1. Daftar di [cloudinary.com](https://cloudinary.com)
2. Dapatkan Cloud Name, API Key, dan API Secret dari dashboard
3. Tambahkan ke `backend/.env`

---

## Troubleshooting

### Backend

| Masalah | Solusi |
|---------|--------|
| Database connection error | Pastikan PostgreSQL berjalan dan `DATABASE_URL` benar |
| Prisma migration error | Jalankan `npx prisma migrate reset` |
| JWT error | Pastikan `JWT_SECRET` di-set di `.env` |
| Redis warning | Normal jika Redis tidak terinstall — backend fallback ke memory cache |

### Frontend

| Masalah | Solusi |
|---------|--------|
| API connection error | Pastikan backend berjalan di port **5001** |
| Build error | Hapus `node_modules` dan jalankan `npm install` kembali |
| Cache Vite error | Hapus folder `node_modules/.vite` |

---

## Catatan Development

- Backend menggunakan **nodemon** untuk hot-reload saat development
- Frontend menggunakan **Vite** untuk HMR dan optimized build
- Semua protected routes memerlukan JWT token di header `Authorization: Bearer <token>`
- Frontend secara otomatis menyertakan token via **Axios interceptors**
- Caching otomatis diinvalidasi saat data berubah (create/update/delete)
- Swagger tersedia di `http://localhost:5001/api-docs` untuk testing API interaktif

---

## Testing

### Backend
- **Framework**: Jest + Supertest
- **Jalankan**: `npm test` di folder `backend/`
- **Coverage**: `npm run test:coverage`

### Frontend
- **Framework**: Vitest + React Testing Library
- **Jalankan**: `npm test` di folder `frontend/`
- **Coverage**: `npm run test:coverage`

---

## Lisensi

ISC

## Author

**Hizkia Reinaldy** — 24110400036
