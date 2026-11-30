-- ==============================================================================
-- PiringCek Database Schema (PostgreSQL / Supabase)
-- Sesuai PRD PiringCek v0.2 (SEVENT X 2026) & docs/api-contract.md
-- ==============================================================================

-- 1. ENUM TYPES
CREATE TYPE slot_type AS ENUM ('pokok', 'hewani', 'nabati', 'sayur', 'buah');
CREATE TYPE confidence_level AS ENUM ('Tinggi', 'Sedang', 'Rendah');
CREATE TYPE image_quality_type AS ENUM ('ok', 'buruk');
CREATE TYPE scan_status_type AS ENUM ('draft', 'confirmed');
CREATE TYPE saran_status_type AS ENUM ('baru', 'dicoba', 'diterapkan');

-- 2. TABEL SPPG (Satuan Pelayanan Pemenuhan Gizi / Dapur MBG)
CREATE TABLE IF NOT EXISTS sppg (
    id VARCHAR(64) PRIMARY KEY,
    nama VARCHAR(150) NOT NULL,
    kota VARCHAR(100) NOT NULL,
    alamat TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.1 TABEL ADMIN SPPG (Akun Administrator Satuan Pelayanan)
-- Relasi: 1 Akun Admin -> 1 SPPG.
CREATE TABLE IF NOT EXISTS admin_sppg (
    id VARCHAR(64) PRIMARY KEY,
    sppg_id VARCHAR(64) NOT NULL REFERENCES sppg(id) ON DELETE CASCADE,
    email VARCHAR(150) NOT NULL UNIQUE,
    nama VARCHAR(150) NOT NULL,
    peran VARCHAR(50) NOT NULL DEFAULT 'admin_sppg',
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. TABEL SEKOLAH (Sekolah Penerima Layanan MBG)
CREATE TABLE IF NOT EXISTS sekolah (
    id VARCHAR(64) PRIMARY KEY,
    sppg_id VARCHAR(64) NOT NULL REFERENCES sppg(id) ON DELETE CASCADE,
    nama VARCHAR(150) NOT NULL,
    jenjang VARCHAR(10) NOT NULL, -- 'SD', 'SMP'
    jumlah_penerima INT NOT NULL DEFAULT 0,
    bias INT NOT NULL DEFAULT 0, -- faktor variasi sisa per sekolah
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. TABEL KOMPONEN MENU (Master Menu Makanan & Nilai Gizi TKPI)
CREATE TABLE IF NOT EXISTS komponen_menu (
    id VARCHAR(64) PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    slot slot_type NOT NULL,
    gramasi_g NUMERIC(6, 2) NOT NULL, -- gram per porsi
    porsi_label VARCHAR(50),           -- mis. '1 butir', '1 potong'
    energi_kkal_100g NUMERIC(6, 2) NOT NULL, -- Kalori per 100g
    protein_g_100g NUMERIC(6, 2) NOT NULL,   -- Protein per 100g
    base_waste_pct INT NOT NULL DEFAULT 0,   -- Acuan rata-rata sisa default
    saran_default TEXT,                      -- Template rekomendasi jika sisa tinggi
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. TABEL MENU HARIAN (Jadwal Rotasi Menu per Tanggal)
CREATE TABLE IF NOT EXISTS menu_harian (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sppg_id VARCHAR(64) NOT NULL REFERENCES sppg(id) ON DELETE CASCADE,
    tanggal DATE NOT NULL,
    posisi_sekat slot_type NOT NULL,
    komponen_menu_id VARCHAR(64) NOT NULL REFERENCES komponen_menu(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_menu_harian UNIQUE (sppg_id, tanggal, posisi_sekat)
);

-- 6. TABEL SCAN (Ompreng yang difoto/diperiksa)
CREATE TABLE IF NOT EXISTS scan (
    id VARCHAR(64) PRIMARY KEY,              -- ID dari client / UUID
    sppg_id VARCHAR(64) REFERENCES sppg(id),
    sekolah_id VARCHAR(64) NOT NULL REFERENCES sekolah(id) ON DELETE CASCADE,
    tanggal DATE NOT NULL,
    diambil_pada TIMESTAMPTZ NOT NULL,       -- ISO timestamp waktu foto diambil
    foto_url TEXT,                           -- Supabase Storage URL / base64
    confidence confidence_level NOT NULL DEFAULT 'Tinggi',
    dikoreksi BOOLEAN NOT NULL DEFAULT FALSE,
    image_quality image_quality_type NOT NULL DEFAULT 'ok',
    status scan_status_type NOT NULL DEFAULT 'confirmed',
    catatan TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. TABEL HASIL SEKAT (Detail Sisa Makanan per Sekat Ompreng)
CREATE TABLE IF NOT EXISTS hasil_sekat (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scan_id VARCHAR(64) NOT NULL REFERENCES scan(id) ON DELETE CASCADE,
    komponen_menu_id VARCHAR(64) NOT NULL REFERENCES komponen_menu(id),
    slot slot_type NOT NULL,
    persen_ai INT NOT NULL,                  -- Nilai tebakan awal AI (kelipatan 5)
    persen_final INT NOT NULL,               -- Nilai final (setelah disetujui/koreksi petugas)
    gram_sisa NUMERIC(8, 2) NOT NULL,        -- (gramasi * persen_final) / 100
    kkal_hilang NUMERIC(8, 2) NOT NULL,      -- Energi terbuang (TKPI)
    protein_hilang NUMERIC(8, 2) NOT NULL,   -- Protein terbuang (TKPI)
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. TABEL DAYA TERIMA (Kuesioner Wajah 1-5 Siswa)
CREATE TABLE IF NOT EXISTS daya_terima (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tanggal DATE NOT NULL,
    sekolah_id VARCHAR(64) NOT NULL REFERENCES sekolah(id) ON DELETE CASCADE,
    komponen_menu_id VARCHAR(64) NOT NULL REFERENCES komponen_menu(id),
    avg_skor NUMERIC(3, 2) NOT NULL,         -- Rata-rata skor 1.0 - 5.0
    jumlah_jawaban INT NOT NULL DEFAULT 1,   -- Jumlah siswa yang menilai (n)
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_daya_terima_harian UNIQUE (tanggal, sekolah_id, komponen_menu_id)
);

-- 9. TABEL SARAN MENU (Insight Menu & Rekomendasi AI)
CREATE TABLE IF NOT EXISTS saran_menu (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    komponen_menu_id VARCHAR(64) NOT NULL REFERENCES komponen_menu(id),
    isi TEXT NOT NULL,
    status saran_status_type NOT NULL DEFAULT 'baru',
    dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- INDEXES UNTUK PERFORMA QUERY
CREATE INDEX IF NOT EXISTS idx_admin_sppg_sppg_id ON admin_sppg(sppg_id);
CREATE INDEX IF NOT EXISTS idx_sekolah_sppg_id ON sekolah(sppg_id);
CREATE INDEX IF NOT EXISTS idx_scan_sppg_id ON scan(sppg_id);
CREATE INDEX IF NOT EXISTS idx_scan_tanggal ON scan(tanggal);
CREATE INDEX IF NOT EXISTS idx_scan_sekolah ON scan(sekolah_id);
CREATE INDEX IF NOT EXISTS idx_hasil_sekat_scan ON hasil_sekat(scan_id);
CREATE INDEX IF NOT EXISTS idx_hasil_sekat_komponen ON hasil_sekat(komponen_menu_id);
CREATE INDEX IF NOT EXISTS idx_daya_terima_query ON daya_terima(tanggal, sekolah_id);
