# PiringCek

Aplikasi web berbahasa Indonesia untuk mendata sisa makanan program Makan Bergizi Gratis (MBG) per sekat ompreng. Petugas SPPG memfoto ompreng yang kembali, memeriksa estimasi sisa per komponen, lalu menyimpannya. Ahli gizi membaca tren, menilai menu, dan mengunduh rekap. Siswa mengisi daya terima lewat formulir singkat.

Dibuat oleh Tim PiringCek, Universitas Primakara, untuk SEVENT X 2026.

## Struktur Repositori

| Folder/Berkas | Isi |
| ------------- | --- |
| `frontend/` | Aplikasi Next.js 14 (App Router, Tailwind, Serverless Route Handlers di `src/app/api`). |
| `frontend/prisma/` | Skema Prisma ORM (`schema.prisma`). |
| `frontend/database/` | Skema PostgreSQL Supabase (`schema.sql`, `storage.sql`, `seed.sql`). |
| `frontend/scripts/` | Skrip pengujian dev & AI Vision (`test-ai.mjs`). |
| `docs/` | [`api-contract.md`](docs/api-contract.md): kontrak API frontend ↔ backend. |

## Menjalankan Aplikasi

Perlu Node.js 20 atau lebih baru.

```sh
cd frontend
npm ci
npm run dev        # http://localhost:3000
```

Perintah lain: `npm run typecheck` dan `npm run build`.

Alur demo: Beranda → Coba demo → Masuk sebagai demo → Scan ompreng → Ambil foto → Simpan → Riwayat.

## Sumber Data

Aplikasi memiliki dua mode sumber data:
- **Demo Mode** (bawaan): berjalan offline di browser dengan data contoh + `localStorage`.
- **Live Backend & AI Mode**: aktif bila `NEXT_PUBLIC_API_URL=/api` diset di `frontend/.env.local` bersama kredensial Supabase dan Gemini API.
