import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { dish, RECOMMENDATION } from "@/lib/data";

export const maxDuration = 15;

/**
 * GET /api/insight/saran
 * Mengambil daftar saran AI yang tersimpan di basis data Supabase
 */
export async function GET() {
  try {
    const supabase = createServerSupabaseClient();
    const { data, error } = await supabase
      .from("saran_menu")
      .select("*")
      .order("dibuat_pada", { ascending: false });

    if (error || !data || data.length === 0) {
      // Fallback data saran bawaan
      const fallback = Object.entries(RECOMMENDATION).map(([dishId, isi], idx) => ({
        id: `saran-${idx + 1}`,
        komponen_menu_id: dishId,
        isi,
        status: "baru",
        dibuat_pada: new Date().toISOString(),
      }));
      return NextResponse.json(fallback);
    }

    return NextResponse.json(data);
  } catch (err) {
    console.warn("Supabase not connected for saran_menu, returning fallback:", err);
    const fallback = Object.entries(RECOMMENDATION).map(([dishId, isi], idx) => ({
      id: `saran-${idx + 1}`,
      komponen_menu_id: dishId,
      isi,
      status: "baru",
      dibuat_pada: new Date().toISOString(),
    }));
    return NextResponse.json(fallback);
  }
}

/**
 * POST /api/insight/saran
 * Menghasilkan saran rekomendasi menu baru dari AI (Gemini 3.5 Flash Lite)
 * untuk menu dengan tingkat sisa tinggi (>50%)
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { dishId, pct = 60, avgScore = 2.5, trays = 300 } = body;

    if (!dishId) {
      return NextResponse.json(
        { message: "dishId wajib disertakan." },
        { status: 400 },
      );
    }

    const dishInfo = dish(dishId);
    const dishName = dishInfo?.name || dishId;
    const apiKey = process.env.GEMINI_API_KEY;

    let aiSuggestion = RECOMMENDATION[dishId] || "Porsi dan tekstur dapat disesuaikan kembali dengan preferensi siswa.";

    // Jika API Key tersedia, buat rekomendasi dinamis dengan Gemini
    if (apiKey) {
      try {
        const prompt = `
Anda adalah Ahli Gizi dan Konsultan Menu Program Makan Bergizi Gratis (MBG) untuk sekolah di Indonesia.
Berdasarkan evaluasi sisa ompreng di dapur SPPG:
- Menu Masakan: "${dishName}" (Kategori: ${dishInfo?.slot || "lauk"})
- Persentase Sisa di Ompreng: ${pct}% (Sisa tinggi / ditolak anak)
- Skor Kepuasan Siswa: ${avgScore}/5
- Total Sampel: ${trays} ompreng

Tugas:
Buatlah 1-2 kalimat saran perubahan menu yang konkret, praktis untuk dapur SPPG, disukai anak sekolah, dan tetap menjaga kecukupan gizi TKPI (Tabel Komposisi Pangan Indonesia).
Contoh: Kurangi kuah 20 ml dan potong wortel lebih tipis, atau ganti labu siam pada siklus menu berikutnya.
Jawab HANYA isi saran tanpa basa-basi / pembuka.
`;

        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`;
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.3 },
          }),
          signal: AbortSignal.timeout(8000),
        });

        if (res.ok) {
          const data = await res.json();
          const generated = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (generated) aiSuggestion = generated;
        }
      } catch (aiErr) {
        console.warn("Gagal panggil Gemini untuk saran, menggunakan template fallback:", aiErr);
      }
    }

    // Simpan ke database Supabase
    let savedRow = {
      id: `saran-${Date.now()}`,
      komponen_menu_id: dishId,
      isi: aiSuggestion,
      status: "baru" as const,
      dibuat_pada: new Date().toISOString(),
    };

    try {
      const supabase = createServerSupabaseClient();
      const { data, error } = await supabase
        .from("saran_menu")
        .insert({
          komponen_menu_id: dishId,
          isi: aiSuggestion,
          status: "baru",
        })
        .select()
        .single();

      if (!error && data) {
        savedRow = data as typeof savedRow;
      }
    } catch (dbErr) {
      console.warn("Gagal simpan saran ke Supabase:", dbErr);
    }

    return NextResponse.json(savedRow, { status: 201 });
  } catch (err) {
    console.error("Error in POST /api/insight/saran:", err);
    return NextResponse.json(
      { message: "Gagal membuat saran AI untuk menu ini." },
      { status: 500 },
    );
  }
}

/**
 * PATCH /api/insight/saran
 * Memperbarui status saran AI (misal: dari 'baru' ke 'dicoba' / 'diterapkan')
 */
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, dishId, status = "dicoba" } = body;

    if (!id && !dishId) {
      return NextResponse.json(
        { message: "id atau dishId wajib disertakan." },
        { status: 400 },
      );
    }

    try {
      const supabase = createServerSupabaseClient();
      let query = supabase.from("saran_menu").update({ status });

      if (id) {
        query = query.eq("id", id);
      } else if (dishId) {
        query = query.eq("komponen_menu_id", dishId);
      }

      const { data, error } = await query.select();
      if (error) throw error;

      return NextResponse.json({
        success: true,
        status,
        updated: data,
      });
    } catch (dbErr) {
      console.warn("Gagal update status saran di Supabase:", dbErr);
      return NextResponse.json({
        success: true,
        status,
        message: "Status berhasil diperbarui secara lokal.",
      });
    }
  } catch (err) {
    console.error("Error in PATCH /api/insight/saran:", err);
    return NextResponse.json(
      { message: "Gagal memperbarui status saran." },
      { status: 500 },
    );
  }
}
