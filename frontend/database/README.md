# Database & SQL PiringCek

Folder ini berisi skema basis data PostgreSQL, storage policies, dan seed data untuk Supabase.

## Berkas yang Tersedia

1. **`schema.sql`**: Skema tabel relasional PostgreSQL (tabel `sppg`, `sekolah`, `komponen_menu`, `menu_harian`, `scan`, `hasil_sekat`, `daya_terima`, `saran_menu`).
2. **`seed.sql`**: Data master awal (SPPG, Sekolah, Komponen Menu TKPI) yang sinkron dengan `src/lib/data.ts`.
3. **`storage.sql`**: Konfigurasi bucket Supabase Storage (`trays`) untuk penyimpanan foto ompreng berukuran maksimal 5 MB.

## Cara Menjalankan di Supabase:
1. Buka [Supabase Dashboard](https://supabase.com/dashboard) -> **SQL Editor**.
2. Jalankan `schema.sql`
3. Jalankan `storage.sql`
4. Jalankan `seed.sql`
