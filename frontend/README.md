# PiringCek — UI enhanced

Peningkatan UI pada project Next.js yang diberikan, untuk pendataan sisa pangan MBG oleh petugas SPPG. Seluruh rute inti dipertahankan. Tidak menggunakan GitHub.

Preview: https://piringcek-ui-enhanced.yuki-ryuzi90.chatgpt.site

Pada preview yang dihosting, tombol **Unduh ZIP project** tersedia di bagian bawah halaman. Paket ZIP disusun pada langkah rilis; tidak menyertakan ZIP di dalam dirinya sendiri.

## Jalankan

Memerlukan Node.js 20 atau lebih baru.

```sh
npm ci
npm run dev
```

Buka http://localhost:3000. Untuk build statis:

```sh
npm run typecheck
npm run build
```

Folder `out/` adalah hasil ekspor yang dapat dilayani oleh hosting statis. Untuk preview hasil build lokal: `python3 -m http.server 8080 --directory out`.

## Isi peningkatan

- Halaman utama dengan fotografi nyata, contoh per komponen interaktif, alur penggunaan, dan pintasan menuju fitur.
- Dasbor dengan ajakan scan yang lebih jelas, navigasi dan hierarki yang konsisten.
- Halaman masuk dengan foto makanan, serta pesan jujur mengenai login demo.
- Tema terang/gelap, navigasi mobile, reduced motion, fokus keyboard, dan CSS responsif.
- Validasi upload 10 MB, penanganan parameter sekolah, serta penyimpanan pengaturan gramasi demo di perangkat.
- Dokumentasi identitas dan kontrak UI di DESIGN.md, PRODUCT.md, UX-CONTRACT.md.

## Alur demo

Beranda → Coba demo → Masuk sebagai demo → Scan ompreng → Ambil foto → Koreksi (opsional) → Simpan → Riwayat. Rekap menyediakan ekspor CSV; daya terima menyimpan jawaban lokal.

## Batas preview

Analisis foto masih simulasi dari project asal, bukan AI produksi. Nilai gizi dan persentase adalah contoh. Login akun belum dihubungkan ke layanan autentikasi. Data scan/feedback disimpan di localStorage browser, bukan server. Pengaturan gramasi tersimpan sebagai pratinjau dan belum diterapkan ke perhitungan scan. Jangan gunakan hasil demo untuk keputusan gizi atau pelaporan resmi.

## Foto

Foto asli, bukan generasi AI. Lihat ASSETS.md untuk sumber dan catatan penggunaan. Foto dokumentasi MBG berasal dari ANTARA dan kredit dipertahankan; foto makanan ilustratif berasal dari Unsplash. Angka demonstrasi terpisah dari foto dokumentasi dan tidak mengklaim analisis foto tersebut.

## Hosting

`.openai/hosting.json` menunjuk ke preview Sites pemilik. Tidak ada kunci API atau kredensial dalam source. Source dan ZIP tidak memerlukan GitHub. Untuk deployment di tempat lain, gunakan output statis dan konfigurasi host sendiri.
