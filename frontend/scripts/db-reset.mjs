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

async function main() {
  console.log("\n=======================================================");
  console.log("🧹 PIRINGCEK: BERSIHKAN / KOSONGKAN DATABASE (RESET)");
  console.log("=======================================================");
  console.log(`📡 Endpoint Target: ${supabaseUrl}\n`);

  const startTime = Date.now();

  console.log("Memulai pembersihan tabel data...");

  // 1. Hapus hasil sekat terlebih dahulu (foreign key ke scan)
  const { error: errHasil } = await supabase
    .from("hasil_sekat")
    .delete()
    .neq("id", "00000000-0000-0000-0000-000000000000");
  if (errHasil) console.warn("   ⚠️ Warning hapus hasil_sekat:", errHasil.message);
  else console.log("   ✓ Tabel 'hasil_sekat' berhasil dikosongkan.");

  // 2. Hapus scan
  const { error: errScan } = await supabase
    .from("scan")
    .delete()
    .neq("id", "__nonexistent__");
  if (errScan) console.warn("   ⚠️ Warning hapus scan:", errScan.message);
  else console.log("   ✓ Tabel 'scan' berhasil dikosongkan.");

  // 3. Hapus daya terima
  const { error: errDaya } = await supabase
    .from("daya_terima")
    .delete()
    .neq("id", "00000000-0000-0000-0000-000000000000");
  if (errDaya) console.warn("   ⚠️ Warning hapus daya_terima:", errDaya.message);
  else console.log("   ✓ Tabel 'daya_terima' berhasil dikosongkan.");

  // 4. Hapus saran menu
  const { error: errSaran } = await supabase
    .from("saran_menu")
    .delete()
    .neq("id", "00000000-0000-0000-0000-000000000000");
  if (errSaran) console.warn("   ⚠️ Warning hapus saran_menu:", errSaran.message);
  else console.log("   ✓ Tabel 'saran_menu' berhasil dikosongkan.");

  // 5. Hapus menu harian
  const { error: errMenuHarian } = await supabase
    .from("menu_harian")
    .delete()
    .neq("id", "00000000-0000-0000-0000-000000000000");
  if (errMenuHarian) console.warn("   ⚠️ Warning hapus menu_harian:", errMenuHarian.message);
  else console.log("   ✓ Tabel 'menu_harian' berhasil dikosongkan.");

  const totalTime = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log("\n=======================================================");
  console.log(`✨ DATABASE BERHASIL DIKOSONGKAN DALAM ${totalTime}s!`);
  console.log("=======================================================\n");
}

main().catch((err) => {
  console.error("❌ Fatal error saat membersihkan database:", err);
  process.exit(1);
});
