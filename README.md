# PiringCek

Aplikasi web berbahasa Indonesia untuk mendata sisa makanan program Makan Bergizi Gratis (MBG) per sekat ompreng. Petugas SPPG memfoto ompreng yang kembali, memeriksa estimasi sisa per komponen, lalu menyimpannya. Ahli gizi membaca tren, menilai menu, dan mengunduh rekap. Siswa mengisi daya terima lewat formulir singkat.

Dibuat oleh Tim PiringCek, Universitas Primakara, untuk SEVENT X 2026.

## Struktur

| Folder      | Isi                                                                 |
| ----------- | ------------------------------------------------------------------- |
| `frontend/` | Aplikasi Next.js 14 (App Router, Tailwind, Motion). Sudah berjalan. |
| `backend/`  | Belum ada isinya.                                                   |
| `docs/`     | [`api-contract.md`](docs/api-contract.md): kontrak API frontend ↔ backend. |

## Menjalankan frontend

Perlu Node.js 20 atau lebih baru.

```sh
cd frontend
npm ci
npm run dev        # http://localhost:3000
```

Perintah lain: `npm run typecheck` dan `npm run build` (ekspor statis ke `out/`, tidak dilacak git).

Alur demo: Beranda → Coba demo → Masuk sebagai demo → Scan ompreng → Ambil foto → Simpan → Riwayat.

## Sumber data

Frontend hanya berbicara dengan satu antarmuka, `DataSource` (`frontend/src/lib/api/`). Ada dua implementasi:

- **Demo** (bawaan): data contoh bawaan ditambah apa yang Anda simpan di `localStorage` browser.
- **Backend**: aktif bila `NEXT_PUBLIC_API_URL` diisi saat build.

```sh
cp .env.example .env.local   # lalu isi NEXT_PUBLIC_API_URL, mis. http://localhost:4000
npm run dev
```

Nilainya ditanam saat build, jadi mengubahnya berarti build ulang. Daftar endpoint dan bentuk JSON ada di [`docs/api-contract.md`](docs/api-contract.md).
