# PiringCek

Aplikasi web berbahasa Indonesia untuk mendata sisa makanan program Makan Bergizi Gratis (MBG) per sekat ompreng. Petugas SPPG memfoto ompreng yang kembali, memeriksa estimasi sisa per komponen, lalu menyimpannya. Ahli gizi membaca tren, menilai menu, dan mengunduh rekap. Siswa mengisi daya terima lewat formulir singkat.

Dibuat oleh Tim PiringCek, Universitas Primakara, untuk SEVENT X 2026.

## Fitur

- **Scan ompreng**: foto ompreng (maks. 10 MB), analisis sisa per sekat (pokok, hewani, nabati, sayur, buah) oleh Gemini Vision, koreksi manual, lalu simpan.
- **Dasbor & Insight**: tren sisa makanan, perbandingan menu, dan saran perbaikan menu.
- **Riwayat & Rekap**: filter riwayat scan, detail per ompreng, ekspor rekap CSV/XLSX.
- **Menu & gramasi**: jadwal menu mingguan, menu khusus per tanggal, pengaturan gramasi porsi.
- **Daya terima**: formulir singkat untuk siswa (skala 1–5 per hidangan).
- Tema terang/gelap, navigasi mobile, dan dukungan reduced motion.

## Peran Pengguna

| Peran | Kegunaan |
| ----- | -------- |
| Petugas Dapur | Scan ompreng, koreksi, simpan. |
| Ahli Gizi | Baca tren, menilai menu, unduh rekap. |
| Administrator SPPG | Semua fitur, termasuk pengelolaan menu. |
| Siswa | Mengisi daya terima di `/daya-terima`. |

## Struktur Repositori

| Folder/Berkas | Isi |
| ------------- | --- |
| `frontend/` | Aplikasi Next.js 14 (App Router, Tailwind) beserta Route Handlers serverless di `src/app/api`. |
| `frontend/src/lib/api/` | Lapisan sumber data: `demo-source.ts` (offline) dan `http-source.ts` (backend). Dipilih di `index.ts`. |
| `frontend/database/` | Skema PostgreSQL Supabase: `schema.sql`, `storage.sql`, `seed.sql` ([panduan](frontend/database/README.md)). |
| `frontend/prisma/` | `schema.prisma`: salinan skema untuk referensi; belum dipakai oleh kode aplikasi. |
| `frontend/scripts/` | Skrip `db-*`, `seed-scans.mjs`, `test-api.mjs`, `test-ai.mjs`. |
| `docs/` | [`api-contract.md`](docs/api-contract.md): kontrak API frontend ↔ backend. |

## Menjalankan (Mode Demo)

Perlu Node.js 20 atau lebih baru. Tanpa konfigurasi apa pun, aplikasi berjalan offline di browser dengan data contoh dan `localStorage`.

```sh
cd frontend
npm ci
npm run dev        # http://localhost:3000
```

Alur demo: Beranda → Coba demo → Masuk sebagai demo → Scan ompreng → Ambil foto → Koreksi (opsional) → Simpan → Riwayat.

Mode demo hanya simulasi: analisis foto bukan AI sungguhan, data tidak keluar dari browser.

## Mode Live (Supabase + Gemini)

1. **Siapkan Supabase.** Buat proyek, lalu di **SQL Editor** jalankan berurutan `frontend/database/schema.sql`, `storage.sql`, `seed.sql` (membuat bucket `trays` untuk foto, maks. 5 MB).
2. **Siapkan Gemini.** Buat API key di [Google AI Studio](https://aistudio.google.com).
3. **Isi environment.** `cp frontend/.env.example frontend/.env.local`, lalu isi:

   | Variabel | Keterangan |
   | -------- | ---------- |
   | `NEXT_PUBLIC_API_URL` | Isi `/api` untuk memakai Route Handlers bawaan. Kosong = Mode Demo. Dibaca saat build; ubah nilainya berarti `npm run build` ulang. |
   | `NEXT_PUBLIC_SUPABASE_URL` | URL proyek Supabase. |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key Supabase. |
   | `SUPABASE_SERVICE_ROLE_KEY` | Service role key; hanya dipakai di server, jangan dikomit. |
   | `GEMINI_API_KEY` | API key Gemini untuk analisis foto. |

4. **Isi data awal (opsional).** Dari `frontend/`: `npm run db:seed`.
5. **Jalankan** `npm run dev` (atau `npm run build && npm start`).

Analisis foto mencoba `gemini-3.5-flash-lite`, lalu `gemini-3.8-flash` bila gagal.

### Akun SPPG

Akun preset berikut tersedia di halaman masuk (kata sandi uji coba tertera di sana: `sppg2026`, untuk admin juga `password123`):

| Email | Peran |
| ----- | ----- |
| `admin.denbar03@sppg.go.id` | Administrator SPPG |
| `gizi@sppg.go.id` | Ahli Gizi |
| `petugas@sppg.go.id` | Petugas Dapur |

Akun preset divalidasi di sisi klien (sesi di `localStorage`). Email lain diautentikasi lewat Supabase Auth. Belum ada token yang dikirim ke backend.

## Skrip

Dari root repositori, atau dari `frontend/` tanpa awalan `--prefix`:

| Perintah | Fungsi |
| -------- | ------ |
| `npm run dev` | Server pengembangan di port 3000. |
| `npm run build` / `npm start` | Build dan jalankan produksi. |
| `npm run typecheck` | `tsc --noEmit`. |
| `npm run test:api` | Uji endpoint `/api/*`; server dev harus sudah berjalan. |
| `npm run test:ai` | Uji analisis Gemini Vision; perlu `GEMINI_API_KEY`. |

Khusus `frontend/` (perlu kredensial Supabase di `.env.local`):

| Perintah | Fungsi |
| -------- | ------ |
| `npm run db:seed` | Isi data master, akun admin, dan menu. |
| `npm run db:reset` | Kosongkan data scan dan daya terima. |
| `npm run db:fresh` | Reset lalu seed ulang. |
| `node scripts/seed-scans.mjs` | Isi riwayat scan 26 hari sebagai data contoh. |

## Rute

| Rute | Halaman |
| ---- | ------- |
| `/` | Beranda |
| `/masuk` | Masuk |
| `/dasbor` | Dasbor |
| `/scan` | Scan ompreng |
| `/riwayat`, `/riwayat/detail` | Riwayat scan dan detailnya |
| `/rekap` | Rekap & ekspor |
| `/insight` | Insight & saran menu |
| `/menu` | Menu & gramasi |
| `/daya-terima` | Formulir siswa |

API: `/api/scans`, `/api/acceptance`, `/api/analyze`, `/api/menu`, `/api/insight/saran`. Detail di [`docs/api-contract.md`](docs/api-contract.md).

## Batasan

- Mode Demo: data contoh, analisis foto simulasi.
- Akun preset tidak memakai layanan autentikasi sungguhan.
- Hasil analisis AI adalah estimasi; selalu dikoreksi petugas sebelum disimpan. Jangan dipakai sebagai satu-satunya dasar keputusan gizi atau pelaporan resmi.
