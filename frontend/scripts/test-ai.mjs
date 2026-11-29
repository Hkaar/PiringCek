import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Fungsi membaca GEMINI_API_KEY dari .env atau .env.local
function loadApiKeyFromEnv() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;

  const envFiles = [
    path.resolve(__dirname, "../.env.local"),
    path.resolve(__dirname, "../.env"),
  ];

  for (const file of envFiles) {
    if (fs.existsSync(file)) {
      const content = fs.readFileSync(file, "utf8");
      const match = content.match(
        /^\s*GEMINI_API_KEY\s*=\s*["']?([^\r\n"']+)["']?/m,
      );
      if (match && match[1]?.trim()) {
        return match[1].trim();
      }
    }
  }
  return null;
}

// 1. Ambil API Key
const apiKey = process.argv[2] || loadApiKeyFromEnv();

if (!apiKey) {
  console.error("❌ ERROR: GEMINI_API_KEY tidak ditemukan!");
  console.log("\n👉 Ada 2 cara menjalankannya:");
  console.log("Cara 1 (Langsung): node scripts/test-ai.mjs <API_KEY_ANDA>");
  console.log(
    "Cara 2: Isi GEMINI_API_KEY=... di file frontend/.env lalu jalankan lagi.",
  );
  process.exit(1);
}

// 2. Jalur foto sampel ompreng
const imagePath = path.resolve(__dirname, "../public/images/892510_1200.webp");

if (!fs.existsSync(imagePath)) {
  console.error(`❌ File gambar tidak ditemukan di: ${imagePath}`);
  process.exit(1);
}

console.log("\n📸 Membaca sampel foto ompreng:", imagePath);
const imageBuffer = fs.readFileSync(imagePath);
const base64Image = imageBuffer.toString("base64");

// 3. Konteks Menu Hari Ini (Sesuai metode Comstock)
const menuContext = [
  { dishId: "nasi-putih", name: "Nasi putih", slot: "pokok" },
  { dishId: "ayam-goreng", name: "Ayam goreng", slot: "hewani" },
  { dishId: "tempe-orek", name: "Tempe orek", slot: "nabati" },
  { dishId: "sayur-sop", name: "Sayur sop", slot: "sayur" },
  { dishId: "pisang", name: "Pisang", slot: "buah" },
];

// 4. System Prompt Sesuai PRD hal. 7
const promptText = `
Anda adalah sistem AI penilai sisa makanan ompreng Makan Bergizi Gratis (MBG) berbasis visual (metode Comstock).
Tugas Anda adalah menaksir sisa makanan per sekat ompreng dari foto yang diberikan.

Menu yang disajikan hari ini pada sekat ompreng:
${JSON.stringify(menuContext, null, 2)}

Aturan Penting:
1. Taksir persentase sisa makanan untuk SETIAP menu di atas (rentang 0 s/d 100).
2. Bulatkan persentase ke kelipatan 5 (contoh: 0, 5, 10, 15, ..., 95, 100).
3. Jika sekat bersih / kosong dimakan habis, sisa = 0.
4. Jika sekat belum disentuh sama sekali, sisa = 100.
5. Tentukan confidence keseluruhan ("Tinggi", "Sedang", atau "Rendah"). Jika foto buram atau berbayang, beri "Sedang" atau "Rendah".
6. WAJIB mengembalikan output HANYA dalam format JSON valid tanpa tanda markdown (tanpa \`\`\`json).

Format JSON yang diwajibkan:
{
  "tray_detected": true,
  "confidence": "Tinggi",
  "items": [
    { "dishId": "nasi-putih", "slot": "pokok", "pct": 15 },
    { "dishId": "ayam-goreng", "slot": "hewani", "pct": 10 },
    { "dishId": "tempe-orek", "slot": "nabati", "pct": 25 },
    { "dishId": "sayur-sop", "slot": "sayur", "pct": 70 },
    { "dishId": "pisang", "slot": "buah", "pct": 0 }
  ],
  "notes": "Deskripsi singkat kondisi sisa makanan"
}
`;

async function testGeminiVision() {
  console.log("⏳ Mengirim foto ke Google Gemini 3.5 Flash Lite Vision...");
  const startTime = Date.now();

  // Menggunakan model gemini-3.5-flash-lite
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`;

  const payload = {
    contents: [
      {
        parts: [
          { text: promptText },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image,
            },
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: "application/json",
    },
  };

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`API Error ${res.status}: ${errText}`);
    }

    const data = await res.json();
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    const rawResult = data.candidates?.[0]?.content?.parts?.[0]?.text;

    console.log(`\n🎉 SUKSES! Respons AI diterima dalam ${duration} detik!`);
    console.log("=========================================");
    console.log(rawResult);
    console.log("=========================================");

    const parsed = JSON.parse(rawResult);
    console.log("\n📋 Ringkasan Analisis:");
    console.log(
      `- Ompreng Terdeteksi : ${parsed.tray_detected ? "Ya ✅" : "Tidak ❌"}`,
    );
    console.log(`- Tingkat Keyakinan  : ${parsed.confidence}`);
    console.log("- Rincian Sisa Sekat :");
    parsed.items?.forEach((item) => {
      console.log(
        `   • [${item.slot.toUpperCase()}] ${item.dishId}: ${item.pct}% sisa`,
      );
    });
    if (parsed.notes) console.log(`- Catatan AI         : "${parsed.notes}"`);
    console.log("");
  } catch (error) {
    console.error("\n❌ Gagal menganalisis gambar:", error.message);
  }
}

testGeminiVision();
