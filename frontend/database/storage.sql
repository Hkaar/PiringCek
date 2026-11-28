-- ==============================================================================
-- PiringCek Supabase Storage Setup
-- Menyiapkan Bucket untuk Foto Ompreng ('trays')
-- ==============================================================================

-- 1. Buat bucket 'trays' jika belum ada (set public = true agar foto bisa ditampilkan di browser)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'trays',
    'trays',
    true,
    5242880, -- Maksimal 5 MB per foto (mengacu PRD hal. 10)
    ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

-- 2. Policy: Publik bisa membaca/melihat foto ompreng
CREATE POLICY "Public Access Foto Ompreng"
ON storage.objects FOR SELECT
USING (bucket_id = 'trays');

-- 3. Policy: Service Role / Server API bisa upload foto
CREATE POLICY "Server Upload Foto Ompreng"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'trays');
