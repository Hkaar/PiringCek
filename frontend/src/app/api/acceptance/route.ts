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

    if (error) {
      console.warn("Gagal membaca daya_terima dari Supabase:", error.message);
      return NextResponse.json<Acceptance[]>([]);
    }

    if (!data || data.length === 0) {
      return NextResponse.json<Acceptance[]>([]);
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
    console.warn("Gagal membaca daya_terima dari Supabase:", err);
    return NextResponse.json<Acceptance[]>([]);
  }
}

/**
 * POST /api/acceptance
 * Menyimpan respon penilaian daya terima siswa dari form QR. Setiap baris yang
 * dikirim adalah tambahan (avg dari n jawaban), digabung ke baris harian yang
 * sudah ada sebagai rata-rata berbobot dan jumlah jawaban kumulatif.
 */
export async function POST(req: NextRequest) {
  try {
    const rows: Acceptance[] = await req.json();

    if (!Array.isArray(rows) || rows.length === 0) {
      return new Response(null, { status: 204 });
    }

    try {
      const supabase = createServerSupabaseClient();
      const key = (tanggal: string, sekolah: string, dish: string) =>
        `${tanggal}|${sekolah}|${dish}`;

      // Gabungkan baris kiriman yang kuncinya sama sebelum menyentuh DB.
      const incoming = new Map<string, { sum: number; n: number; row: Acceptance }>();
      for (const r of rows) {
        const k = key(r.date, r.schoolId, r.dishId);
        const cur = incoming.get(k);
        if (cur) {
          cur.sum += r.avg * r.n;
          cur.n += r.n;
        } else {
          incoming.set(k, { sum: r.avg * r.n, n: r.n, row: r });
        }
      }

      const dates = Array.from(new Set(rows.map((r) => r.date)));
      const schools = Array.from(new Set(rows.map((r) => r.schoolId)));
      const { data: existing, error: readError } = await supabase
        .from("daya_terima")
        .select("tanggal, sekolah_id, komponen_menu_id, avg_skor, jumlah_jawaban")
        .in("tanggal", dates)
        .in("sekolah_id", schools);
      if (readError) throw readError;

      const prev = new Map(
        (existing ?? []).map((d) => [
          key(d.tanggal, d.sekolah_id, d.komponen_menu_id),
          { avg: Number(d.avg_skor), n: d.jumlah_jawaban },
        ]),
      );

      const insertRows = Array.from(incoming, ([k, v]) => {
        const old = prev.get(k);
        const n = (old?.n ?? 0) + v.n;
        const sum = (old ? old.avg * old.n : 0) + v.sum;
        return {
          tanggal: v.row.date,
          sekolah_id: v.row.schoolId,
          komponen_menu_id: v.row.dishId,
          avg_skor: Math.round((sum / n) * 100) / 100,
          jumlah_jawaban: n,
        };
      });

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
