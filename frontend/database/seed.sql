-- ==============================================================================
-- PiringCek Seed Data (PostgreSQL / Supabase)
-- Master data & data contoh yang persis dengan data frontend (frontend/src/lib/data.ts)
-- ==============================================================================

-- 1. SPPG
INSERT INTO sppg (id, nama, kota, alamat)
VALUES ('sppg-denpasar-barat-03', 'SPPG Denpasar Barat 03', 'Denpasar', 'Jl. Gunung Agung No. 12, Denpasar Barat')
ON CONFLICT (id) DO NOTHING;

-- 1.1 ADMIN SPPG (Akun Administrator Satuan Pelayanan)
INSERT INTO admin_sppg (id, sppg_id, email, nama, peran, password_hash)
VALUES 
    ('admin-denbar03', 'sppg-denpasar-barat-03', 'admin.denbar03@sppg.go.id', 'Admin SPPG Denpasar Barat 03', 'admin_sppg', 'password123'),
    ('gizi-denbar03', 'sppg-denpasar-barat-03', 'gizi@sppg.go.id', 'dr. Ni Made Ayu, M.Gizi', 'ahli_gizi', 'password123'),
    ('petugas-denbar03', 'sppg-denpasar-barat-03', 'petugas@sppg.go.id', 'I Wayan Sugiarta', 'petugas_lapangan', 'password123')
ON CONFLICT (id) DO NOTHING;

-- 2. SEKOLAH
INSERT INTO sekolah (id, sppg_id, nama, jenjang, jumlah_penerima, bias)
VALUES
    ('sdn2-pemecutan', 'sppg-denpasar-barat-03', 'SDN 2 Pemecutan', 'SD', 412, 4),
    ('sdn5-dauhpuri', 'sppg-denpasar-barat-03', 'SDN 5 Dauh Puri', 'SD', 356, 0),
    ('smpn3-denpasar', 'sppg-denpasar-barat-03', 'SMPN 3 Denpasar', 'SMP', 684, -5)
ON CONFLICT (id) DO NOTHING;

-- 3. KOMPONEN MENU (DISHES)
INSERT INTO komponen_menu (id, nama, slot, gramasi_g, porsi_label, energi_kkal_100g, protein_g_100g, base_waste_pct, saran_default)
VALUES
    ('nasi-putih', 'Nasi putih', 'pokok', 150, NULL, 180, 3.0, 14, 'Porsi nasi bisa disesuaikan dengan jenjang kelas agar sisa minimal.'),
    ('nasi-kuning', 'Nasi kuning', 'pokok', 150, NULL, 190, 3.3, 11, 'Daya terima sangat baik, pertahankan aroma dan tekstur gurihnya.'),
    ('ayam-goreng', 'Ayam goreng', 'hewani', 60, NULL, 260, 27.0, 9, 'Menu favorit anak-anak, sisa sangat rendah.'),
    ('telur-rebus', 'Telur rebus', 'hewani', 55, '1 butir', 154, 12.4, 13, 'Sajikan dalam keadaan mudah dikupas agar anak tidak kesulitan.'),
    ('tongkol-balado', 'Tongkol balado', 'hewani', 60, NULL, 180, 22.0, 24, 'Rasa pedas jadi keluhan siswa SD. Sediakan versi tidak pedas untuk jenjang SD.'),
    ('tempe-orek', 'Tempe orek', 'nabati', 40, NULL, 215, 14.0, 27, 'Tempe orek kering cenderung tersisa di pinggir sekat. Tambah sedikit kecap dan sajikan lebih basah.'),
    ('tahu-bacem', 'Tahu bacem', 'nabati', 40, NULL, 150, 10.0, 31, 'Rasa bacem yang terlalu manis kurang disukai. Coba tahu goreng tepung tipis dengan gramasi yang sama.'),
    ('sayur-sop', 'Sayur sop', 'sayur', 80, NULL, 28, 1.2, 69, 'Kuah sop sering tersisa bersama wortelnya. Coba ganti ke sayur bening jagung, atau kurangi porsi 20 g dan pisahkan kuah dari nasi.'),
    ('tumis-kangkung', 'Tumis kangkung', 'sayur', 70, NULL, 45, 2.5, 51, 'Batang kangkung yang panjang sulit dimakan anak SD. Potong lebih pendek dan kurangi minyak; uji coba di satu sekolah dulu.'),
    ('sayur-bening', 'Sayur bening bayam', 'sayur', 80, NULL, 22, 1.8, 37, 'Daya terima cukup baik. Pertahankan, dan pertimbangkan sebagai pengganti sayur sop.'),
    ('pisang', 'Pisang', 'buah', 100, '1 buah', 92, 1.0, 6, 'Buah praktis dan sangat disukai.'),
    ('semangka', 'Semangka', 'buah', 120, '1 potong', 30, 0.6, 9, 'Segar dan mudah dimakan.'),
    ('jeruk', 'Jeruk', 'buah', 110, '1 buah', 45, 0.9, 19, 'Jeruk yang asam sering ditinggal. Pilih jeruk manis atau ganti ke pepaya pada hari yang sama.')
ON CONFLICT (id) DO NOTHING;

-- 4. SARAN MENU AWAL (INSIGHT)
INSERT INTO saran_menu (komponen_menu_id, isi, status)
VALUES
    ('sayur-sop', 'Kuah sop sering tersisa bersama wortelnya. Coba ganti ke sayur bening jagung, atau kurangi porsi 20 g dan pisahkan kuah dari nasi.', 'baru'),
    ('tumis-kangkung', 'Batang kangkung yang panjang sulit dimakan anak SD. Potong lebih pendek dan kurangi minyak; uji coba di satu sekolah dulu.', 'baru'),
    ('tahu-bacem', 'Rasa bacem yang terlalu manis kurang disukai. Coba tahu goreng tepung tipis dengan gramasi yang sama.', 'baru'),
    ('tempe-orek', 'Tempe orek kering cenderung tersisa di pinggir sekat. Tambah sedikit kecap dan sajikan lebih basah.', 'baru')
ON CONFLICT DO NOTHING;
