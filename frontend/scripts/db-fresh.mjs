import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createClient } from "@supabase/supabase-js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 1. Baca kredensial dari .env.local atau .env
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
  console.error("❌ ERROR: NEXT_PUBLIC_SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum diset!");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// Import generator data dari data.ts
async function loadSeedData() {
  const {
    DISHES,
    SCHOOLS,
    MENU_ROTATION,
    SEED_SCANS,
    SEED_ACCEPTANCE,
    RECOMMENDATION,
    gramLeft,
    kkalLost,
    proteinLost,
  } = await import("../src/lib/data.ts");
  return {
    DISHES,
    SCHOOLS,
    MENU_ROTATION,
    SEED_SCANS,
    SEED_ACCEPTANCE,
    RECOMMENDATION,
    gramLeft,
    kkalLost,
    proteinLost,
  };
}

async function main() {
  console.log("\n=======================================================");
  console.log("🚀 PIRINGCEK: RESET DATABASE (FRESH) & SEEDING SUPABASE");
  console.log("=======================================================");
  console.log(`📡 Endpoint Target: ${supabaseUrl}`);

  const startTime = Date.now();
  const data = await loadSeedData();

  // --------------------------------------------------------------------------
  // LANGKAH 1: BERSIHKAN TABEL (FRESH / TRUNCATE)
  // --------------------------------------------------------------------------
  console.log("\n🧹 [1/5] Membersihkan data lama di tabel database...");

  // Hapus hasil sekat terlebih dahulu (foreign key ke scan)
  const { error: errHasil } = await supabase
    .from("hasil_sekat")
    .delete()
    .neq("id", "00000000-0000-0000-0000-000000000000");
  if (errHasil) console.warn("   ⚠️ Warning hapus hasil_sekat:", errHasil.message);
  else console.log("   ✓ Tabel 'hasil_sekat' dibersihkan.");

  // Hapus scan
  const { error: errScan } = await supabase
    .from("scan")
    .delete()
    .neq("id", "__nonexistent__");
  if (errScan) console.warn("   ⚠️ Warning hapus scan:", errScan.message);
  else console.log("   ✓ Tabel 'scan' dibersihkan.");

  // Hapus daya terima
  const { error: errDaya } = await supabase
    .from("daya_terima")
    .delete()
    .neq("id", "00000000-0000-0000-0000-000000000000");
  if (errDaya) console.warn("   ⚠️ Warning hapus daya_terima:", errDaya.message);
  else console.log("   ✓ Tabel 'daya_terima' dibersihkan.");

  // Hapus saran menu
  const { error: errSaran } = await supabase
    .from("saran_menu")
    .delete()
    .neq("id", "00000000-0000-0000-0000-000000000000");
  if (errSaran) console.warn("   ⚠️ Warning hapus saran_menu:", errSaran.message);
  else console.log("   ✓ Tabel 'saran_menu' dibersihkan.");

  // Hapus menu harian
  const { error: errMenuHarian } = await supabase
    .from("menu_harian")
    .delete()
    .neq("id", "00000000-0000-0000-0000-000000000000");
  if (errMenuHarian) console.warn("   ⚠️ Warning hapus menu_harian:", errMenuHarian.message);
  else console.log("   ✓ Tabel 'menu_harian' dibersihkan.");

  // --------------------------------------------------------------------------
  // LANGKAH 2: SEED MASTER DATA (SPPG, SEKOLAH, KOMPONEN MENU)
  // --------------------------------------------------------------------------
  console.log("\n📦 [2/5] Memasukkan data master (SPPG, Sekolah, Menu TKPI)...");

  // SPPG
  const { error: errSppg } = await supabase.from("sppg").upsert(
    {
      id: "sppg-denpasar-barat-03",
      nama: "SPPG Denpasar Barat 03",
      kota: "Denpasar",
      alamat: "Jl. Gunung Agung No. 12, Denpasar Barat",
    },
    { onConflict: "id" }
  );
  if (errSppg) console.warn("   ⚠️ Warning upsert sppg:", errSppg.message);
  else console.log("   ✓ Master SPPG tersimpan.");

  // Sekolah
  const sekolahRows = data.SCHOOLS.map((s) => ({
    id: s.id,
    sppg_id: "sppg-denpasar-barat-03",
    nama: s.name,
    jenjang: s.level,
    jumlah_penerima: s.recipients,
    bias: s.bias,
  }));
  const { error: errSekolah } = await supabase
    .from("sekolah")
    .upsert(sekolahRows, { onConflict: "id" });
  if (errSekolah) console.warn("   ⚠️ Warning upsert sekolah:", errSekolah.message);
  else console.log(`   ✓ ${sekolahRows.length} Sekolah tersimpan.`);

  // Komponen Menu
  const komponenRows = data.DISHES.map((d) => ({
    id: d.id,
    nama: d.name,
    slot: d.slot,
    gramasi_g: d.gram,
    porsi_label: d.portion || null,
    energi_kkal_100g: d.kkal,
    protein_g_100g: d.protein,
    base_waste_pct: d.base,
    saran_default:
      data.RECOMMENDATION[d.id] || "Sajikan segar dan sesuaikan bumbu dengan kesukaan siswa.",
  }));
  const { error: errKomponen } = await supabase
    .from("komponen_menu")
    .upsert(komponenRows, { onConflict: "id" });
  if (errKomponen) console.warn("   ⚠️ Warning upsert komponen_menu:", errKomponen.message);
  else console.log(`   ✓ ${komponenRows.length} Komponen Menu TKPI tersimpan.`);

  // Saran Awal
  const saranRows = Object.entries(data.RECOMMENDATION).map(([dishId, isi]) => ({
    komponen_menu_id: dishId,
    isi,
    status: "baru",
  }));
  const { error: errSaranInsert } = await supabase.from("saran_menu").insert(saranRows);
  if (errSaranInsert) console.warn("   ⚠️ Warning insert saran_menu:", errSaranInsert.message);
  else console.log(`   ✓ ${saranRows.length} Rekomendasi/Saran Awal tersimpan.`);

  // --------------------------------------------------------------------------
  // LANGKAH 3: SIKLUS MINGGUAN MENU HARIAN (7 HARI)
  // --------------------------------------------------------------------------
  console.log("\n📅 [3/5] Mengatur Template Siklus Mingguan (Senin – Minggu)...");
  const TEMPLATE_DATES = {
    1: "2026-01-05", // Senin
    2: "2026-01-06", // Selasa
    3: "2026-01-07", // Rabu
    4: "2026-01-08", // Kamis
    5: "2026-01-09", // Jumat
    6: "2026-01-10", // Sabtu
    7: "2026-01-11", // Minggu
  };

  const menuHarianRows = [];
  const slots = ["pokok", "hewani", "nabati", "sayur", "buah"];

  for (let day = 1; day <= 7; day++) {
    const tDate = TEMPLATE_DATES[day];
    const rotation = data.MENU_ROTATION[(day - 1) % data.MENU_ROTATION.length];
    slots.forEach((slot, idx) => {
      menuHarianRows.push({
        sppg_id: "sppg-denpasar-barat-03",
        tanggal: tDate,
        posisi_sekat: slot,
        komponen_menu_id: rotation[idx],
      });
    });
  }

  const { error: errMenuTemplate } = await supabase
    .from("menu_harian")
    .upsert(menuHarianRows, { onConflict: "sppg_id,tanggal,posisi_sekat" });
  if (errMenuTemplate) console.warn("   ⚠️ Warning upsert menu_harian template:", errMenuTemplate.message);
  else console.log(`   ✓ ${menuHarianRows.length} Slot Jadwal Siklus 7 Hari tersimpan.`);

  // --------------------------------------------------------------------------
  // LANGKAH 4: SEED DAYA TERIMA KUESIONER
  // --------------------------------------------------------------------------
  console.log("\n📊 [4/5] Memasukkan data Daya Terima Kuesioner (26 hari)...");
  const dayaTerimaRows = data.SEED_ACCEPTANCE.map((a) => ({
    tanggal: a.date,
    sekolah_id: a.schoolId,
    komponen_menu_id: a.dishId,
    avg_skor: a.avg,
    jumlah_jawaban: a.n,
  }));

  const BATCH_SIZE_DAYA = 300;
  for (let i = 0; i < dayaTerimaRows.length; i += BATCH_SIZE_DAYA) {
    const chunk = dayaTerimaRows.slice(i, i + BATCH_SIZE_DAYA);
    const { error } = await supabase
      .from("daya_terima")
      .upsert(chunk, { onConflict: "tanggal,sekolah_id,komponen_menu_id" });
    if (error) {
      console.warn(`   ⚠️ Warning daya_terima batch ${i}:`, error.message);
    }
  }
  console.log(`   ✓ ${dayaTerimaRows.length} Data Daya Terima tersimpan.`);

  // --------------------------------------------------------------------------
  // LANGKAH 5: SEED RIWAYAT SCAN & HASIL SEKAT (26 HARI LAYANAN)
  // --------------------------------------------------------------------------
  console.log("\n🍱 [5/5] Memasukkan Riwayat Scan Ompreng & Rincian Sekat...");
  const scanRows = data.SEED_SCANS.map((s) => ({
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

  const itemRows = [];
  for (const s of data.SEED_SCANS) {
    for (const it of s.items) {
      itemRows.push({
        scan_id: s.id,
        komponen_menu_id: it.dishId,
        slot: it.slot,
        persen_ai: it.pct,
        persen_final: it.pct,
        gram_sisa: Number(data.gramLeft(it).toFixed(2)),
        kkal_hilang: Number(data.kkalLost(it).toFixed(2)),
        protein_hilang: Number(data.proteinLost(it).toFixed(2)),
      });
    }
  }

  // Batch insert scan
  const BATCH_SIZE_SCAN = 250;
  for (let i = 0; i < scanRows.length; i += BATCH_SIZE_SCAN) {
    const chunk = scanRows.slice(i, i + BATCH_SIZE_SCAN);
    const { error } = await supabase.from("scan").upsert(chunk, { onConflict: "id" });
    if (error) {
      console.error(`❌ Gagal insert batch scan (${i}):`, error.message);
      process.exit(1);
    }
    process.stdout.write(`   ✓ ${Math.min(i + BATCH_SIZE_SCAN, scanRows.length)} / ${scanRows.length} scan tersimpan\r`);
  }
  console.log(`\n   ✓ Seluruh header scan (${scanRows.length} ompreng) berhasil tersimpan.`);

  // Batch insert hasil sekat
  const BATCH_SIZE_ITEM = 500;
  for (let i = 0; i < itemRows.length; i += BATCH_SIZE_ITEM) {
    const chunk = itemRows.slice(i, i + BATCH_SIZE_ITEM);
    const { error } = await supabase.from("hasil_sekat").insert(chunk);
    if (error && !error.message.includes("duplicate")) {
      console.warn(`   ⚠️ Warning batch sekat (${i}):`, error.message);
    }
    process.stdout.write(`   ✓ ${Math.min(i + BATCH_SIZE_ITEM, itemRows.length)} / ${itemRows.length} sekat tersimpan\r`);
  }
  console.log(`\n   ✓ Seluruh hasil sekat (${itemRows.length} item) berhasil tersimpan.`);

  const totalTime = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log("\n=======================================================");
  console.log(`✨ DATABASE FRESH & SEED BERHASIL SELESAI DALAM ${totalTime}s!`);
  console.log("=======================================================");
  console.log("Semua tabel di Supabase kini telah bersih dan terisi data standar terbaru.\n");
}

main().catch((err) => {
  console.error("❌ Fatal error saat reset/seed database:", err);
  process.exit(1);
});
