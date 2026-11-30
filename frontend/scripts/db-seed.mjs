import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createClient } from "@supabase/supabase-js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Baca kredensial dari .env.local atau .env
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
  console.log("🌱 PIRINGCEK: SEEDING DATA KE SUPABASE");
  console.log("=======================================================");
  console.log(`📡 Endpoint Target: ${supabaseUrl}\n`);

  const startTime = Date.now();
  const data = await loadSeedData();

  // --------------------------------------------------------------------------
  // LANGKAH 1: SEED MASTER DATA (SPPG, SEKOLAH, KOMPONEN MENU)
  // --------------------------------------------------------------------------
  console.log("📦 [1/4] Memasukkan data master (SPPG, Sekolah, Menu TKPI)...");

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

  // Seed Admin Auth Users & Admin Table
  const adminUsers = [
    {
      email: "admin.denbar03@sppg.go.id",
      password: "password123",
      name: "Admin SPPG Denpasar Barat 03",
      role: "admin_sppg",
      sppg_id: "sppg-denpasar-barat-03",
    },
    {
      email: "gizi@sppg.go.id",
      password: "password123",
      name: "dr. Ni Made Ayu, M.Gizi",
      role: "ahli_gizi",
      sppg_id: "sppg-denpasar-barat-03",
    },
    {
      email: "petugas@sppg.go.id",
      password: "password123",
      name: "I Wayan Sugiarta",
      role: "petugas_lapangan",
      sppg_id: "sppg-denpasar-barat-03",
    },
  ];

  for (const adm of adminUsers) {
    try {
      const { data: userRes, error: userErr } = await supabase.auth.admin.createUser({
        email: adm.email,
        password: adm.password,
        email_confirm: true,
        user_metadata: {
          name: adm.name,
          role: adm.role,
          sppg_id: adm.sppg_id,
        },
      });
      if (userErr && !userErr.message.includes("already")) {
        console.warn(`   ⚠️ Warning create auth user ${adm.email}:`, userErr.message);
      }
    } catch (e) {
      // Ignored if user already exists
    }

    // Upsert ke admin_sppg jika tabel sudah dibuat di Supabase
    try {
      await supabase.from("admin_sppg").upsert(
        {
          id: `admin-${adm.email.split("@")[0]}`,
          sppg_id: adm.sppg_id,
          email: adm.email,
          nama: adm.name,
          peran: adm.role,
          password_hash: adm.password,
        },
        { onConflict: "id" }
      );
    } catch (_) {}
  }
  console.log(`   ✓ ${adminUsers.length} Akun Admin SPPG siap.`);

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
  if (errSaranInsert && !errSaranInsert.message.includes("duplicate")) {
    console.warn("   ⚠️ Warning insert saran_menu:", errSaranInsert.message);
  } else {
    console.log(`   ✓ ${saranRows.length} Rekomendasi/Saran Awal tersimpan.`);
  }

  // --------------------------------------------------------------------------
  // LANGKAH 2: SIKLUS MINGGUAN MENU HARIAN (7 HARI)
  // --------------------------------------------------------------------------
  console.log("\n📅 [2/4] Mengatur Template Siklus Mingguan (Senin – Minggu)...");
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
  // LANGKAH 3: SEED DAYA TERIMA KUESIONER
  // --------------------------------------------------------------------------
  console.log("\n📊 [3/4] Memasukkan data Daya Terima Kuesioner (26 hari)...");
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
  // LANGKAH 4: SEED RIWAYAT SCAN & HASIL SEKAT (26 HARI LAYANAN)
  // --------------------------------------------------------------------------
  console.log("\n🍱 [4/4] Memasukkan Riwayat Scan Ompreng & Rincian Sekat...");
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
  console.log(`✨ SEEDING DATABASE SELESAI DALAM ${totalTime}s!`);
  console.log("=======================================================\n");
}

main().catch((err) => {
  console.error("❌ Fatal error saat seeding database:", err);
  process.exit(1);
});
