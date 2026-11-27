import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  SEED_SCANS,
  gramLeft,
  kkalLost,
  proteinLost,
  type Scan,
} from "@/lib/data";

// In-memory fallback jika Supabase credentials belum diisi
let memoryScans: Scan[] = [...SEED_SCANS];

export async function GET() {
  try {
    const supabase = createServerSupabaseClient();
    const { data, error } = await supabase
      .from("scan")
      .select("*, items:hasil_sekat(*)")
      .order("diambil_pada", { ascending: true })
      .limit(2000);

    if (error || !data || data.length === 0) {
      // Fallback ke seed scans jika DB kosong
      return NextResponse.json<Scan[]>(memoryScans);
    }

    const scans: Scan[] = data.map((row) => ({
      id: row.id,
      at: row.diambil_pada,
      date: row.tanggal,
      schoolId: row.sekolah_id,
      confidence: row.confidence,
      corrected: row.dikoreksi,
      photo: row.foto_url || undefined,
      items: (row.items || []).map((it) => ({
        dishId: it.komponen_menu_id,
        slot: it.slot,
        pct: it.persen_final,
      })),
    }));

    return NextResponse.json<Scan[]>(scans);
  } catch (err) {
    console.warn("Supabase not connected or error in GET /api/scans, using fallback:", err);
    return NextResponse.json<Scan[]>(memoryScans);
  }
}

export async function POST(req: Request) {
  try {
    const scan: Scan = await req.json();

    if (!scan || !scan.items || !scan.schoolId) {
      return NextResponse.json(
        { message: "Data scan tidak lengkap." },
        { status: 400 },
      );
    }

    const scanId = scan.id || `s-${Date.now()}`;
    let photoUrl = scan.photo;

    try {
      const supabase = createServerSupabaseClient();

      // 1. Upload foto ke Supabase Storage 'trays' jika berupa base64 Data URL
      if (photoUrl && photoUrl.startsWith("data:image/")) {
        try {
          const match = photoUrl.match(/^data:(image\/\w+);base64,(.+)$/);
          if (match) {
            const mimeType = match[1];
            const ext = mimeType.split("/")[1] || "jpg";
            const buffer = Buffer.from(match[2], "base64");
            const fileName = `${scanId}.${ext}`;

            const { error: uploadError } = await supabase.storage
              .from("trays")
              .upload(fileName, buffer, {
                contentType: mimeType,
                upsert: true,
              });

            if (!uploadError) {
              const { data: publicData } = supabase.storage
                .from("trays")
                .getPublicUrl(fileName);
              if (publicData?.publicUrl) {
                photoUrl = publicData.publicUrl;
              }
            }
          }
        } catch (storageErr) {
          console.warn("Storage upload failed, keeping original photo reference:", storageErr);
        }
      }

      // 2. Simpan header scan
      const { error: scanError } = await supabase.from("scan").insert({
        id: scanId,
        sekolah_id: scan.schoolId,
        tanggal: scan.date,
        diambil_pada: scan.at,
        foto_url: photoUrl || null,
        confidence: scan.confidence || "Tinggi",
        dikoreksi: Boolean(scan.corrected),
        status: "confirmed",
      });

      if (scanError) throw scanError;

      // 3. Simpan rincian hasil sekat
      if (scan.items.length > 0) {
        const itemRows = scan.items.map((it) => ({
          scan_id: scanId,
          komponen_menu_id: it.dishId,
          slot: it.slot,
          persen_ai: it.pct,
          persen_final: it.pct,
          gram_sisa: gramLeft(it),
          kkal_hilang: kkalLost(it),
          protein_hilang: proteinLost(it),
        }));

        await supabase.from("hasil_sekat").insert(itemRows);
      }
    } catch (dbErr) {
      console.warn("Failed saving to Supabase, saving to memory fallback:", dbErr);
      memoryScans.push({ ...scan, id: scanId, photo: photoUrl });
    }

    const saved: Scan = { ...scan, id: scanId, photo: photoUrl };
    return NextResponse.json<Scan>(saved, { status: 201 });
  } catch (err) {
    console.error("Error in POST /api/scans:", err);
    return NextResponse.json(
      { message: "Terjadi kesalahan saat menyimpan data scan." },
      { status: 500 },
    );
  }
}
