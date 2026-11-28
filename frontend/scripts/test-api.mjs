import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Deteksi host: Coba 127.0.0.1 terlebih dahulu untuk menghindari masalah IPv6 di Windows
let BASE_URL = process.env.API_BASE_URL || "http://127.0.0.1:3000";

async function checkServer() {
  try {
    await fetch(`${BASE_URL}/api/scans`, { signal: AbortSignal.timeout(2000) });
    return true;
  } catch {
    // Jika 127.0.0.1 gagal, coba localhost
    try {
      BASE_URL = "http://localhost:3000";
      await fetch(`${BASE_URL}/api/scans`, { signal: AbortSignal.timeout(2000) });
      return true;
    } catch {
      return false;
    }
  }
}

async function runTests() {
  console.log(`\n🔍 Memeriksa koneksi server lokal di ${BASE_URL}...`);
  const isUp = await checkServer();

  if (!isUp) {
    console.error(`\n❌ ERROR: Server Next.js belum menyala atau tidak terjangkau di port 3000!`);
    console.log(`\n👉 CARA MEMPERBAIKI:`);
    console.log(`1. Buka satu terminal, masuk ke folder 'frontend', lalu jalankan:`);
    console.log(`   npm run dev`);
    console.log(`2. Tunggu sampai muncul teks "Ready in ... ms" atau "Local: http://localhost:3000"`);
    console.log(`3. Buka terminal KEDUA (jangan tutup terminal pertama), lalu jalankan lagi:`);
    console.log(`   npm run test:api\n`);
    process.exit(1);
  }

  console.log(`✅ Server terdeteksi aktif di ${BASE_URL}!\n`);
  console.log(`🚀 Memulai Pengujian Endpoint API...\n`);

  let passed = 0;
  let total = 0;

  async function test(name, fn) {
    total++;
    try {
      process.stdout.write(`⏳ [TEST ${total}] ${name}... `);
      await fn();
      console.log("✅ BERHASIL");
      passed++;
    } catch (err) {
      console.log(`❌ GAGAL: ${err.message}`);
    }
  }

  // 1. Test GET /api/scans
  await test("GET /api/scans (Riwayat Scan)", async () => {
    const res = await fetch(`${BASE_URL}/api/scans`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error("Format respons bukan array");
    if (data.length === 0) throw new Error("Data scan kosong");
  });

  // 2. Test GET /api/acceptance
  await test("GET /api/acceptance (Daya Terima Siswa)", async () => {
    const res = await fetch(`${BASE_URL}/api/acceptance`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error("Format respons bukan array");
    if (data.length === 0) throw new Error("Data daya terima kosong");
  });

  // 3. Test POST /api/analyze (AI Scanning Ompreng)
  await test("POST /api/analyze (Kirim Foto ke AI Vision)", async () => {
    const imgPath = path.resolve(__dirname, "../public/images/mbg-tray.jpg");
    if (!fs.existsSync(imgPath)) throw new Error("File sampel gambar mbg-tray.jpg tidak ditemukan");

    const blob = new Blob([fs.readFileSync(imgPath)], { type: "image/jpeg" });
    const formData = new FormData();
    formData.append("photo", blob, "tray.jpg");
    formData.append("schoolId", "sdn2-pemecutan");
    formData.append("date", "2026-11-26");
    formData.append(
      "menu",
      JSON.stringify(["nasi-putih", "ayam-goreng", "tempe-orek", "sayur-sop", "pisang"])
    );

    const res = await fetch(`${BASE_URL}/api/analyze`, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data.items || !Array.isArray(data.items)) throw new Error("Tidak ada array items dalam respons");
    if (!data.confidence) throw new Error("Tidak ada field confidence");
  });

  // 4. Test POST /api/scans (Simpan Scan Baru)
  await test("POST /api/scans (Simpan Scan)", async () => {
    const newScan = {
      id: `test-${Date.now()}`,
      at: new Date().toISOString(),
      date: "2026-11-26",
      schoolId: "sdn2-pemecutan",
      confidence: "Tinggi",
      corrected: false,
      items: [
        { dishId: "nasi-putih", slot: "pokok", pct: 10 },
        { dishId: "ayam-goreng", slot: "hewani", pct: 5 },
        { dishId: "tempe-orek", slot: "nabati", pct: 15 },
        { dishId: "sayur-sop", slot: "sayur", pct: 60 },
        { dishId: "pisang", slot: "buah", pct: 0 },
      ],
    };

    const res = await fetch(`${BASE_URL}/api/scans`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newScan),
    });

    if (res.status !== 201) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.id !== newScan.id) throw new Error("ID scan tidak sesuai");
  });

  // 5. Test POST /api/acceptance (Simpan Kuesioner Siswa)
  await test("POST /api/acceptance (Simpan Skor Wajah)", async () => {
    const feedback = [
      {
        date: "2026-11-26",
        schoolId: "sdn2-pemecutan",
        dishId: "sayur-sop",
        avg: 3.5,
        n: 1,
      },
    ];

    const res = await fetch(`${BASE_URL}/api/acceptance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(feedback),
    });

    if (res.status !== 204) throw new Error(`HTTP ${res.status}`);
  });

  // 6. Test GET /api/insight/saran (Ambil Saran AI)
  await test("GET /api/insight/saran (Daftar Saran Menu)", async () => {
    const res = await fetch(`${BASE_URL}/api/insight/saran`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error("Format respons bukan array");
  });

  // 7. Test POST /api/insight/saran (Buat Saran AI Baru)
  await test("POST /api/insight/saran (Generasi Saran AI)", async () => {
    const res = await fetch(`${BASE_URL}/api/insight/saran`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        dishId: "sayur-sop",
        pct: 69,
        avgScore: 2.1,
        trays: 420,
      }),
    });
    if (res.status !== 201) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data.isi) throw new Error("Tidak ada isi saran");
  });

  console.log(`\n🎯 Hasil Pengujian: ${passed}/${total} Tes Berhasil.\n`);
}

runTests();
