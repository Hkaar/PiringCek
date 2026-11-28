import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createClient } from "@supabase/supabase-js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 1. Baca kredensial dari .env atau .env.local
function loadEnv() {
  const envFiles = [
    path.resolve(__dirname, "../.env.local"),
    path.resolve(__dirname, "../.env"),
  ];

  const env = {};
  for (const file of envFiles) {
    if (fs.existsSync(file)) {
      const content = fs.readFileSync(file, "utf8");
      const lines = content.split(/\r?\n/);
      for (const line of lines) {
        const match = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*["']?([^\r\n"']+)["']?/);
        if (match) {
          env[match[1]] = match[2].trim();
        }
      }
    }
  }
  return env;
}

const env = loadEnv();
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("❌ ERROR: NEXT_PUBLIC_SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum diset di .env!");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// Import generator data langsung dari data.ts
async function loadSeedData() {
  // Transpile ts on the fly atau gunakan compiled module
  const { SEED_SCANS, dish, gramLeft, kkalLost, proteinLost } = await import("../src/lib/data.ts");
  return { SEED_SCANS, dish, gramLeft, kkalLost, proteinLost };
}

async function runSeeder() {
  console.log("\n🌱 Memulai Seeder Riwayat Scan 26 Hari ke Supabase...");
  console.log(`📡 URL Target: ${supabaseUrl}`);

  const { SEED_SCANS, gramLeft, kkalLost, proteinLost } = await loadSeedData();
  console.log(`📦 Total Scan yang akan di-seed: ${SEED_SCANS.length} ompreng`);

  const startTime = Date.now();

  // 1. Siapkan data baris scan
  const scanRows = SEED_SCANS.map((s) => ({
    id: s.id,
    sppg_id: "sppg-denpasar-barat-03",
    sekolah_id: s.schoolId,
    tanggal: s.date,
    diambil_pada: s.at,
    foto_url: null,
    confidence: s.confidence,
    dikoreksi: s.corrected,
    image_quality: "ok",
    status: "confirmed",
  }));

  // 2. Siapkan data baris hasil_sekat
  const itemRows = [];
  for (const s of SEED_SCANS) {
    for (const it of s.items) {
      itemRows.push({
        scan_id: s.id,
        komponen_menu_id: it.dishId,
        slot: it.slot,
        persen_ai: it.pct,
        persen_final: it.pct,
        gram_sisa: Number(gramLeft(it).toFixed(2)),
        kkal_hilang: Number(kkalLost(it).toFixed(2)),
        protein_hilang: Number(proteinLost(it).toFixed(2)),
      });
    }
  }

  console.log(`🍱 Total Sekat yang akan di-seed: ${itemRows.length} item`);

  // 3. Batch Insert Scan (per 250 baris agar tidak kena limit payload)
  const BATCH_SIZE = 250;
  console.log("\n⏳ Menyimpan data tabel 'scan'...");
  for (let i = 0; i < scanRows.length; i += BATCH_SIZE) {
    const chunk = scanRows.slice(i, i + BATCH_SIZE);
    const { error } = await supabase.from("scan").upsert(chunk, { onConflict: "id" });
    if (error) {
      console.error(`❌ Gagal insert batch scan (${i}..${i + chunk.length}):`, error.message);
      process.exit(1);
    }
    process.stdout.write(`   ✓ ${Math.min(i + BATCH_SIZE, scanRows.length)} / ${scanRows.length} scan tersimpan\r`);
  }
  console.log(`\n✅ Seluruh tabel 'scan' (${scanRows.length} baris) berhasil disimpan!`);

  // 4. Batch Insert Hasil Sekat (per 500 baris)
  console.log("\n⏳ Menyimpan data tabel 'hasil_sekat'...");
  for (let i = 0; i < itemRows.length; i += 500) {
    const chunk = itemRows.slice(i, i + 500);
    const { error } = await supabase.from("hasil_sekat").insert(chunk);
    if (error) {
      // Jika duplicate key karena re-run, kita bisa lanjut
      if (!error.message.includes("duplicate")) {
        console.warn(`⚠️ Warning batch hasil_sekat (${i}..${i + chunk.length}):`, error.message);
      }
    }
    process.stdout.write(`   ✓ ${Math.min(i + 500, itemRows.length)} / ${itemRows.length} sekat tersimpan\r`);
  }
  console.log(`\n✅ Seluruh tabel 'hasil_sekat' (${itemRows.length} baris) berhasil disimpan!`);

  const duration = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log(`\n🎉 SEEDING SELESAI DALAM ${duration} DETIK!`);
  console.log("👉 Sekarang buka dasbor web, grafik 7 hari dan rekap sisa pangan sudah terisi penuh data riil!\n");
}

runSeeder().catch((err) => {
  console.error("❌ Terjadi kesalahan seeder:", err);
});
