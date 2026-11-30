import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  SEED_SCANS,
  dish,
  gramLeft,
  kkalLost,
  proteinLost,
  type Scan,
} from "@/lib/data";

// In-memory fallback jika Supabase credentials belum diisi
let memoryScans: Scan[] = [...SEED_SCANS];

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const targetId = searchParams.get("id");
    const sppgId = searchParams.get("sppgId");
    const supabase = createServerSupabaseClient();

    // Jika mencari 1 scan tertentu berdasarkan ID
    if (targetId) {
      const { data: row, error } = await supabase
        .from("scan")
        .select("*, items:hasil_sekat(*)")
        .eq("id", targetId)
        .maybeSingle();

      if (row && !error) {
        const singleScan: Scan = {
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
        };
        return NextResponse.json(singleScan);
      }

      // Cek in-memory fallback
      const inMem = memoryScans.find((s) => s.id === targetId);
      if (inMem) return NextResponse.json(inMem);
    }

    let query = supabase
      .from("scan")
      .select("*, items:hasil_sekat(*)")
      .order("diambil_pada", { ascending: false })
      .limit(2000);

    if (sppgId) {
      query = query.eq("sppg_id", sppgId);
    }

    const { data, error } = await query;

    if (error) {
      console.warn("Gagal membaca scan dari Supabase:", error.message);
      return NextResponse.json<Scan[]>([]);
    }

    // Jika database kosong, kembalikan array kosong (sinkron dengan database)
    if (!data || data.length === 0) {
      return NextResponse.json<Scan[]>([]);
    }

    // Urutkan kembali secara kronologis (terlama ke terbaru) dari 2000 scan terkini
    const chronologicalData = [...data].reverse();

    const scans: Scan[] = chronologicalData.map((row) => ({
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
      const { error: scanError } = await supabase.from("scan").upsert(
        {
          id: scanId,
          sppg_id: scan.sppgId || "sppg-denpasar-barat-03",
          sekolah_id: scan.schoolId,
          tanggal: scan.date,
          diambil_pada: scan.at,
          foto_url: photoUrl || null,
          confidence: scan.confidence || "Tinggi",
          dikoreksi: Boolean(scan.corrected),
          status: "confirmed",
        },
        { onConflict: "id" },
      );

      if (scanError) {
        console.error("Gagal insert ke tabel scan:", scanError);
        throw scanError;
      }

      // 3. Pastikan semua komponen menu terdaftar di database Supabase (mencegah foreign key error)
      if (scan.items.length > 0) {
        const dishIds = [...new Set(scan.items.map((it) => it.dishId))];
        const { data: existingKomponen } = await supabase
          .from("komponen_menu")
          .select("id")
          .in("id", dishIds);

        const existingSet = new Set(existingKomponen?.map((k) => k.id) || []);
        const missingIds = dishIds.filter((id) => !existingSet.has(id));

        if (missingIds.length > 0) {
          const missingRows = missingIds.map((id) => {
            const d = dish(id);
            return {
              id,
              nama: d.name,
              slot: d.slot,
              gramasi_g: d.gram,
              porsi_label: d.portion || null,
              energi_kkal_100g: d.kkal,
              protein_g_100g: d.protein,
              base_waste_pct: d.base,
              saran_default:
                "Sajikan segar dan sesuaikan bumbu dengan kesukaan siswa.",
            };
          });
          await supabase
            .from("komponen_menu")
            .upsert(missingRows, { onConflict: "id" });
        }

        // Hapus detail lama jika update scan yang sama
        await supabase.from("hasil_sekat").delete().eq("scan_id", scanId);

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

        const { error: itemError } = await supabase
          .from("hasil_sekat")
          .insert(itemRows);

        if (itemError) {
          console.error("Gagal insert ke tabel hasil_sekat:", itemError);
          throw itemError;
        }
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

// DELETE /api/scans: Mengosongkan data scan di Supabase
export async function DELETE() {
  try {
    const supabase = createServerSupabaseClient();
    await supabase
      .from("hasil_sekat")
      .delete()
      .neq("id", "00000000-0000-0000-0000-000000000000");
    await supabase.from("scan").delete().neq("id", "__nonexistent__");
    memoryScans = [];
    return NextResponse.json({
      success: true,
      message: "Seluruh data scan berhasil dikosongkan dari Supabase.",
    });
  } catch (err) {
    console.error("Error in DELETE /api/scans:", err);
    return NextResponse.json(
      { message: "Gagal mengosongkan data scan." },
      { status: 500 },
    );
  }
}
