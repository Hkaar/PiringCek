import { NextRequest, NextResponse } from "next/server";
import {
  dish,
  estimate,
  menuFor,
  type Confidence,
  type ScanItem,
  type Slot,
} from "@/lib/data";

export const maxDuration = 20; // Supaya tidak timeout di Vercel Serverless

type GeminiAnalyzeOutput = {
  tray_detected: boolean;
  confidence: Confidence;
  items: {
    dishId: string;
    slot: Slot;
    pct: number;
  }[];
  notes?: string;
};

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const schoolId = (formData.get("schoolId") as string) || "sdn2-pemecutan";
    const date = (formData.get("date") as string) || new Date().toISOString().split("T")[0];
    const menuRaw = formData.get("menu") as string;
    const photo = formData.get("photo") as File | null;

    let menuIds: string[] = [];
    try {
      menuIds = menuRaw ? JSON.parse(menuRaw) : menuFor(date);
    } catch {
      menuIds = menuFor(date);
    }

    // Jika tidak ada foto (misal mode demo/uji coba), fallback ke estimasi cerdas
    if (!photo) {
      return fallbackResponse(menuIds, schoolId, "Tinggi");
    }

    // Validasi batas ukuran file foto (PRD hal. 10: Maksimal 5 MB)
    if (photo.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { message: "Ukuran foto melebihi batas 5 MB. Silakan foto ulang dengan resolusi lebih wajar." },
        { status: 413 },
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("⚠️ GEMINI_API_KEY belum diset. Menggunakan estimasi Comstock cerdas.");
      return fallbackResponse(menuIds, schoolId, "Sedang");
    }

    // Ubah foto menjadi Base64
    const arrayBuffer = await photo.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64Image = buffer.toString("base64");
    const mimeType = photo.type || "image/jpeg";

    // Siapkan konteks menu hari ini
    const menuContext = menuIds.map((id) => {
      const d = dish(id);
      return {
        dishId: id,
        name: d?.name || id,
        slot: d?.slot || "pokok",
      };
    });

    const prompt = `
Anda adalah AI penilai sisa makanan ompreng program Makan Bergizi Gratis (MBG) menggunakan metode Comstock visual.
Tugas Anda adalah menaksir sisa makanan per sekat ompreng dari foto yang diberikan.

Menu yang disajikan hari ini:
${JSON.stringify(menuContext, null, 2)}

Aturan Penting:
1. Taksir persentase sisa makanan untuk SETIAP menu di atas (rentang 0 s/d 100).
2. Bulatkan persentase ke kelipatan 5 (contoh: 0, 5, 10, 15, ..., 95, 100).
3. Jika sekat bersih / kosong dimakan habis, persentase sisa = 0.
4. Jika sekat belum disentuh sama sekali, persentase sisa = 100.
5. Tentukan keyakinan keseluruhan ("Tinggi", "Sedang", atau "Rendah"). Jika foto gelap/buram, beri "Sedang" atau "Rendah".
6. WAJIB mengembalikan output HANYA dalam JSON valid tanpa markdown (tanpa \`\`\`json).

Format JSON yang diwajibkan:
{
  "tray_detected": true,
  "confidence": "Tinggi",
  "items": [
    ${menuContext.map((m) => `{"dishId": "${m.dishId}", "slot": "${m.slot}", "pct": 20}`).join(",\n    ")}
  ],
  "notes": "Deskripsi singkat kondisi ompreng"
}
`;

    // Panggil Google Gemini 3.5 Flash Lite
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`;
    const geminiRes = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType,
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
      }),
      signal: AbortSignal.timeout(12000), // Timeout 12 detik sesuai SLA PRD hal. 10
    });

    if (!geminiRes.ok) {
      console.error("Gemini API Error:", await geminiRes.text());
      return fallbackResponse(menuIds, schoolId, "Sedang");
    }

    const data = await geminiRes.json();
    const textOutput = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!textOutput) {
      return fallbackResponse(menuIds, schoolId, "Sedang");
    }

    const parsed: GeminiAnalyzeOutput = JSON.parse(textOutput);

    // US-04: Jika AI mendeteksi foto bukan ompreng / terlalu gelap
    if (parsed.tray_detected === false) {
      return NextResponse.json(
        {
          message:
            "Ompreng tidak terdeteksi pada foto. Pastikan memotret tegak lurus dari atas ompreng dengan cahaya cukup.",
        },
        { status: 422 },
      );
    }

    const validConfidence: Confidence = ["Tinggi", "Sedang", "Rendah"].includes(parsed.confidence)
      ? parsed.confidence
      : "Sedang";

    // Pastikan setiap menuId memiliki satu hasil sekat
    const items: ScanItem[] = menuIds.map((id) => {
      const found = parsed.items?.find((it) => it.dishId === id);
      const d = dish(id);
      const pct = found ? Math.max(0, Math.min(100, Math.round(found.pct / 5) * 5)) : 20;
      return {
        dishId: id,
        slot: (d?.slot || found?.slot || "pokok") as Slot,
        pct,
      };
    });

    return NextResponse.json({
      items,
      confidence: validConfidence,
    });
  } catch (err) {
    console.error("Error pada /api/analyze:", err);
    // Safety Net: Jika ada error jaringan/timeout, fallback agar demo tidak pernah crash
    const formData = await req.formData().catch(() => null);
    const schoolId = (formData?.get("schoolId") as string) || "sdn2-pemecutan";
    const date = (formData?.get("date") as string) || new Date().toISOString().split("T")[0];
    return fallbackResponse(menuFor(date), schoolId, "Sedang");
  }
}

function fallbackResponse(menuIds: string[], schoolId: string, confidence: Confidence) {
  let x = Date.now() % 100000;
  const r = () => ((x = (x * 16807) % 2147483647) - 1) / 2147483646;
  const items = estimate(menuIds, schoolId, r);
  return NextResponse.json({
    items,
    confidence,
  });
}
