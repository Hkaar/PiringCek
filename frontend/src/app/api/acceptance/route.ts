import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { SEED_ACCEPTANCE, type Acceptance } from "@/lib/data";

/**
 * GET /api/acceptance
 * Mengembalikan rekap daya terima siswa untuk dasbor, insight, dan rekap.
 */
export async function GET() {
  try {
    const supabase = createServerSupabaseClient();
    const { data, error } = await supabase
      .from("daya_terima")
      .select("tanggal, sekolah_id, komponen_menu_id, avg_skor, jumlah_jawaban");

    if (error || !data || data.length === 0) {
      return NextResponse.json(SEED_ACCEPTANCE);
    }

    const rows: Acceptance[] = data.map((d) => ({
      date: d.tanggal,
      schoolId: d.sekolah_id,
      dishId: d.komponen_menu_id,
      avg: Number(d.avg_skor),
      n: d.jumlah_jawaban,
    }));

    return NextResponse.json(rows);
  } catch (err) {
    console.warn("Koneksi Supabase belum diset. Menggunakan SEED_ACCEPTANCE:", err);
    return NextResponse.json(SEED_ACCEPTANCE);
  }
}

/**
 * POST /api/acceptance
 * Menyimpan respon penilaian daya terima siswa dari form QR.
 */
export async function POST(req: NextRequest) {
  try {
    const rows: Acceptance[] = await req.json();

    if (!Array.isArray(rows) || rows.length === 0) {
      return new Response(null, { status: 204 });
    }

    try {
      const supabase = createServerSupabaseClient();
      const insertRows = rows.map((r) => ({
        tanggal: r.date,
        sekolah_id: r.schoolId,
        komponen_menu_id: r.dishId,
        avg_skor: r.avg,
        jumlah_jawaban: r.n,
      }));

      const { error } = await supabase.from("daya_terima").upsert(insertRows, {
        onConflict: "tanggal,sekolah_id,komponen_menu_id",
      });

      if (error) {
        console.error("Gagal upsert daya_terima:", error);
      }
    } catch (dbErr) {
      console.warn("Supabase belum terhubung saat menyimpan daya_terima:", dbErr);
    }

    return new Response(null, { status: 204 });
  } catch (err) {
    console.error("Error pada POST /api/acceptance:", err);
    return NextResponse.json(
      { message: "Gagal menyimpan respon daya terima siswa." },
      { status: 500 },
    );
  }
}
