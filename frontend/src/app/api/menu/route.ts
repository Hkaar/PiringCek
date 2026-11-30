import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  DISHES,
  MENU_ROTATION,
  SPPG,
  menuFor,
  type Slot,
} from "@/lib/data";

const DEFAULT_SPPG_ID = "sppg-denpasar-barat-03";

// Tanggal patokan template mingguan (Senin 2026-01-05 s/d Minggu 2026-01-11)
const TEMPLATE_DATES: Record<number, string> = {
  1: "2026-01-05", // Senin
  2: "2026-01-06", // Selasa
  3: "2026-01-07", // Rabu
  4: "2026-01-08", // Kamis
  5: "2026-01-09", // Jumat
  6: "2026-01-10", // Sabtu
  7: "2026-01-11", // Minggu
};

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");
    const date = searchParams.get("date");
    const sppgId = searchParams.get("sppgId") || DEFAULT_SPPG_ID;

    const supabase = createServerSupabaseClient();

    // 1. Permintaan jadwal mingguan (7 hari)
    if (type === "weekly") {
      const templateDateList = Object.values(TEMPLATE_DATES);
      const { data: rows, error } = await supabase
        .from("menu_harian")
        .select("tanggal, posisi_sekat, komponen_menu_id")
        .eq("sppg_id", sppgId)
        .in("tanggal", templateDateList);

      if (error) {
        console.warn("Gagal membaca menu_harian dari Supabase:", error.message);
      }

      // Bangun struktur jadwal 7 hari
      const schedule: Record<number, Record<Slot, string>> = {};

      for (let day = 1; day <= 7; day++) {
        const tDate = TEMPLATE_DATES[day];
        const dayRows = rows?.filter((r) => r.tanggal === tDate) || [];

        // Fallback default rotasi jika hari belum tersimpan di DB
        const fallbackList = MENU_ROTATION[(day - 1) % MENU_ROTATION.length];
        const fallbackMap: Record<Slot, string> = {
          pokok: fallbackList[0] || "nasi-putih",
          hewani: fallbackList[1] || "ayam-goreng",
          nabati: fallbackList[2] || "tempe-orek",
          sayur: fallbackList[3] || "sayur-sop",
          buah: fallbackList[4] || "pisang",
        };

        schedule[day] = {
          pokok:
            dayRows.find((r) => r.posisi_sekat === "pokok")?.komponen_menu_id ||
            fallbackMap.pokok,
          hewani:
            dayRows.find((r) => r.posisi_sekat === "hewani")?.komponen_menu_id ||
            fallbackMap.hewani,
          nabati:
            dayRows.find((r) => r.posisi_sekat === "nabati")?.komponen_menu_id ||
            fallbackMap.nabati,
          sayur:
            dayRows.find((r) => r.posisi_sekat === "sayur")?.komponen_menu_id ||
            fallbackMap.sayur,
          buah:
            dayRows.find((r) => r.posisi_sekat === "buah")?.komponen_menu_id ||
            fallbackMap.buah,
        };
      }

      return NextResponse.json({
        success: true,
        sppgId,
        schedule,
      });
    }

    // 2. Permintaan menu spesifik untuk satu tanggal
    if (date) {
      // Prioritas A: Cek apakah ada menu khusus/override untuk tanggal riil ini
      const { data: specificRows } = await supabase
        .from("menu_harian")
        .select("posisi_sekat, komponen_menu_id")
        .eq("sppg_id", sppgId)
        .eq("tanggal", date);

      if (specificRows && specificRows.length >= 5) {
        const menu = [
          specificRows.find((r) => r.posisi_sekat === "pokok")?.komponen_menu_id || "nasi-putih",
          specificRows.find((r) => r.posisi_sekat === "hewani")?.komponen_menu_id || "ayam-goreng",
          specificRows.find((r) => r.posisi_sekat === "nabati")?.komponen_menu_id || "tempe-orek",
          specificRows.find((r) => r.posisi_sekat === "sayur")?.komponen_menu_id || "sayur-sop",
          specificRows.find((r) => r.posisi_sekat === "buah")?.komponen_menu_id || "pisang",
        ];
        return NextResponse.json({
          success: true,
          date,
          menu,
          source: "specific_date_override",
        });
      }

      // Prioritas B: Cek template siklus mingguan berdasarkan hari dalam minggu
      const d = new Date(date + "T08:00:00");
      const dayOfWeek = d.getDay() === 0 ? 7 : d.getDay(); // 1=Senin ... 7=Minggu
      const templateDate = TEMPLATE_DATES[dayOfWeek];

      const { data: templateRows } = await supabase
        .from("menu_harian")
        .select("posisi_sekat, komponen_menu_id")
        .eq("sppg_id", sppgId)
        .eq("tanggal", templateDate);

      if (templateRows && templateRows.length >= 5) {
        const menu = [
          templateRows.find((r) => r.posisi_sekat === "pokok")?.komponen_menu_id || "nasi-putih",
          templateRows.find((r) => r.posisi_sekat === "hewani")?.komponen_menu_id || "ayam-goreng",
          templateRows.find((r) => r.posisi_sekat === "nabati")?.komponen_menu_id || "tempe-orek",
          templateRows.find((r) => r.posisi_sekat === "sayur")?.komponen_menu_id || "sayur-sop",
          templateRows.find((r) => r.posisi_sekat === "buah")?.komponen_menu_id || "pisang",
        ];
        return NextResponse.json({
          success: true,
          date,
          menu,
          dayOfWeek,
          source: "weekly_cycle_template",
        });
      }

      // Prioritas C: Fallback rotasi default aplikasi
      return NextResponse.json({
        success: true,
        date,
        menu: menuFor(date),
        source: "default_rotation",
      });
    }

    // Default: Ambil daftar master komponen menu
    const { data: komponen } = await supabase
      .from("komponen_menu")
      .select("*")
      .order("slot");

    // Semua hidangan (termasuk yang diarsipkan) untuk menjamin riwayat scan lampau tetap terbaca
    const allDishes =
      komponen && komponen.length > 0
        ? komponen.map((k) => ({
            id: k.id,
            name: k.nama,
            slot: k.slot as Slot,
            gram: Number(k.gramasi_g),
            portion: k.porsi_label || undefined,
            kkal: Number(k.energi_kkal_100g),
            protein: Number(k.protein_g_100g),
            base: Number(k.base_waste_pct) || 15,
            isArchived: Boolean(k.saran_default?.startsWith("[ARCHIVED]")),
          }))
        : DISHES;

    // Hidangan aktif saja untuk pilihan menu & rotasi baru
    const activeDishes = allDishes.filter((d) => !d.isArchived);

    return NextResponse.json({
      success: true,
      dishes: activeDishes,
      allDishes: allDishes,
      komponen: komponen || DISHES,
    });
  } catch (err) {
    console.error("GET /api/menu error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal membaca data menu dari server." },
      { status: 500 },
    );
  }
}

// POST: Tambah menu baru ATAU Simpan template jadwal mingguan (7 hari) ke Supabase database
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // 1. TAMBAH MENU BARU KE DATABASE (komponen_menu)
    if (body.action === "add_dish" && body.dish) {
      const d = body.dish;
      if (!d.nama || !d.slot || !d.gramasi_g) {
        return NextResponse.json(
          {
            success: false,
            error: "Nama masakan, kategori sekat, dan gramasi wajib diisi.",
          },
          { status: 400 },
        );
      }

      const id = (
        d.id ||
        d.nama
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
      ) || `menu-${Date.now()}`;

      const newDishRow = {
        id,
        nama: d.nama.trim(),
        slot: d.slot,
        gramasi_g: Number(d.gramasi_g),
        porsi_label: d.porsi_label?.trim() || null,
        energi_kkal_100g: Number(d.energi_kkal_100g) || 60,
        protein_g_100g: Number(d.protein_g_100g) || 4.0,
        base_waste_pct: Number(d.base_waste_pct) || 15,
        saran_default:
          d.saran_default?.trim() ||
          "Sajikan segar dan sesuaikan bumbu dengan kesukaan siswa.",
      };

      const supabase = createServerSupabaseClient();
      const { data, error } = await supabase
        .from("komponen_menu")
        .upsert(newDishRow, { onConflict: "id" })
        .select()
        .single();

      if (error) {
        console.error("Gagal menambahkan menu ke komponen_menu:", error);
        throw error;
      }

      const createdDish = {
        id: newDishRow.id,
        name: newDishRow.nama,
        slot: newDishRow.slot as Slot,
        gram: newDishRow.gramasi_g,
        portion: newDishRow.porsi_label || undefined,
        kkal: newDishRow.energi_kkal_100g,
        protein: newDishRow.protein_g_100g,
        base: newDishRow.base_waste_pct,
      };

      return NextResponse.json({
        success: true,
        dish: createdDish,
        message: `Menu '${newDishRow.nama}' berhasil ditambahkan ke database Supabase!`,
      });
    }

    // 2. EDIT / PERBARUI INFORMASI MENU DI DATABASE (komponen_menu)
    if (
      (body.action === "edit_dish" || body.action === "update_dish") &&
      body.dish
    ) {
      const d = body.dish;
      if (!d.id || !d.nama || !d.slot || !d.gramasi_g) {
        return NextResponse.json(
          {
            success: false,
            error: "ID menu, nama masakan, kategori sekat, dan gramasi wajib diisi.",
          },
          { status: 400 },
        );
      }

      const updatedDishRow = {
        id: d.id,
        nama: d.nama.trim(),
        slot: d.slot,
        gramasi_g: Number(d.gramasi_g),
        porsi_label: d.porsi_label?.trim() || null,
        energi_kkal_100g: Number(d.energi_kkal_100g) || 60,
        protein_g_100g: Number(d.protein_g_100g) || 4.0,
        base_waste_pct: Number(d.base_waste_pct) || 15,
        saran_default:
          d.saran_default?.trim() ||
          "Sajikan segar dan sesuaikan bumbu dengan kesukaan siswa.",
      };

      const supabase = createServerSupabaseClient();
      const { data, error } = await supabase
        .from("komponen_menu")
        .upsert(updatedDishRow, { onConflict: "id" })
        .select()
        .single();

      if (error) {
        console.error("Gagal memperbarui menu di komponen_menu:", error);
        throw error;
      }

      const updatedDish = {
        id: updatedDishRow.id,
        name: updatedDishRow.nama,
        slot: updatedDishRow.slot as Slot,
        gram: updatedDishRow.gramasi_g,
        portion: updatedDishRow.porsi_label || undefined,
        kkal: updatedDishRow.energi_kkal_100g,
        protein: updatedDishRow.protein_g_100g,
        base: updatedDishRow.base_waste_pct,
      };

      return NextResponse.json({
        success: true,
        dish: updatedDish,
        message: `Informasi menu '${updatedDishRow.nama}' berhasil diperbarui di database Supabase!`,
      });
    }

    // 3. HAPUS / ARSIPKAN MENU (komponen_menu) - Melindungi riwayat scan lampau
    if (body.action === "delete_dish" && body.id) {
      const supabase = createServerSupabaseClient();

      const { data: existing } = await supabase
        .from("komponen_menu")
        .select("id, nama, saran_default")
        .eq("id", body.id)
        .single();

      if (!existing) {
        return NextResponse.json({
          success: true,
          id: body.id,
          message: "Menu tidak ditemukan atau sudah dihapus.",
        });
      }

      // Tandai saran_default dengan prefix [ARCHIVED]
      // Data tetap ada di Supabase sehingga seluruh riwayat scan (tabel hasil_sekat & scan) TIDAK TERHAPUS!
      const currentSaran = existing.saran_default || "";
      const archivedSaran = currentSaran.startsWith("[ARCHIVED]")
        ? currentSaran
        : `[ARCHIVED] ${currentSaran}`.trim();

      const { error: updateError } = await supabase
        .from("komponen_menu")
        .update({ saran_default: archivedSaran })
        .eq("id", body.id);

      if (updateError) {
        console.error("Gagal mengarsipkan menu:", updateError);
        throw updateError;
      }

      return NextResponse.json({
        success: true,
        id: body.id,
        archived: true,
        message: `Menu '${existing.nama}' berhasil dihapus dari daftar aktif. Riwayat scan lampau tetap tersimpan aman.`,
      });
    }

    // 4. RESET OVERRIDE MENU TANGGAL SPESIFIK KE SIKLUS MINGGUAN
    if (body.action === "reset_date_override" && body.date) {
      const todayStr = new Date().toLocaleDateString("sv-SE");
      if (body.date < todayStr) {
        return NextResponse.json(
          {
            success: false,
            error: "Menu pada tanggal lampau tidak dapat direset demi menjaga integritas data riwayat audit.",
          },
          { status: 400 },
        );
      }

      const sppgId = body.sppgId || DEFAULT_SPPG_ID;
      const supabase = createServerSupabaseClient();
      const { error } = await supabase
        .from("menu_harian")
        .delete()
        .eq("sppg_id", sppgId)
        .eq("tanggal", body.date);

      if (error) {
        console.error("Gagal mereset override menu:", error);
        throw error;
      }

      return NextResponse.json({
        success: true,
        message: `Menu tanggal ${body.date} berhasil direset ke siklus mingguan.`,
      });
    }

    // 5. SIMPAN JADWAL SIKLUS MINGGUAN (7 HARI)
    const sppgId = body.sppgId || DEFAULT_SPPG_ID;
    const schedule = body.schedule as Record<number, Record<Slot, string>>;

    if (!schedule || typeof schedule !== "object") {
      return NextResponse.json(
        { success: false, error: "Format data jadwal mingguan tidak valid." },
        { status: 400 },
      );
    }

    const supabase = createServerSupabaseClient();
    const rowsToUpsert: {
      sppg_id: string;
      tanggal: string;
      posisi_sekat: Slot;
      komponen_menu_id: string;
    }[] = [];

    // Iterasi 7 hari (Senin s/d Minggu)
    for (let day = 1; day <= 7; day++) {
      const templateDate = TEMPLATE_DATES[day];
      const daySlots = schedule[day];
      if (!daySlots) continue;

      const slots: Slot[] = ["pokok", "hewani", "nabati", "sayur", "buah"];
      for (const slot of slots) {
        if (daySlots[slot]) {
          rowsToUpsert.push({
            sppg_id: sppgId,
            tanggal: templateDate,
            posisi_sekat: slot,
            komponen_menu_id: daySlots[slot],
          });
        }
      }
    }

    if (rowsToUpsert.length === 0) {
      return NextResponse.json(
        { success: false, error: "Tidak ada jadwal yang dapat disimpan." },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from("menu_harian")
      .upsert(rowsToUpsert, {
        onConflict: "sppg_id,tanggal,posisi_sekat",
      })
      .select();

    if (error) {
      console.error("Gagal menyimpan ke menu_harian:", error);
      throw error;
    }

    return NextResponse.json({
      success: true,
      savedCount: data?.length || rowsToUpsert.length,
      message: "Jadwal siklus mingguan berhasil disimpan ke database Supabase.",
    });
  } catch (err) {
    console.error("POST /api/menu error:", err);
    return NextResponse.json(
      {
        success: false,
        error:
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat menyimpan jadwal mingguan ke database.",
      },
      { status: 500 },
    );
  }
}

// PUT: Simpan kustomisasi menu khusus untuk satu tanggal tertentu
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const sppgId = body.sppgId || DEFAULT_SPPG_ID;
    const date = body.date as string; // "YYYY-MM-DD"
    const items = body.items as Record<Slot, string>;

    if (!date || !items) {
      return NextResponse.json(
        { success: false, error: "Tanggal dan item menu wajib disertakan." },
        { status: 400 },
      );
    }

    const todayStr = new Date().toLocaleDateString("sv-SE");
    if (date < todayStr) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Menu pada tanggal lampau tidak dapat diubah demi menjaga integritas data riwayat audit.",
        },
        { status: 400 },
      );
    }

    const supabase = createServerSupabaseClient();
    const slots: Slot[] = ["pokok", "hewani", "nabati", "sayur", "buah"];
    const rows = slots
      .filter((s) => items[s])
      .map((s) => ({
        sppg_id: sppgId,
        tanggal: date,
        posisi_sekat: s,
        komponen_menu_id: items[s],
      }));

    const { data, error } = await supabase
      .from("menu_harian")
      .upsert(rows, {
        onConflict: "sppg_id,tanggal,posisi_sekat",
      })
      .select();

    if (error) throw error;

    return NextResponse.json({
      success: true,
      date,
      savedCount: data?.length || rows.length,
      message: `Menu khusus tanggal ${date} berhasil disimpan ke database Supabase.`,
    });
  } catch (err) {
    console.error("PUT /api/menu error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal menyimpan kustomisasi menu harian." },
      { status: 500 },
    );
  }
}

// PATCH: Perbarui gramasi porsi di tabel komponen_menu di Supabase
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const gramasiMap = body.gramasi as Record<string, number>;

    if (!gramasiMap || typeof gramasiMap !== "object") {
      return NextResponse.json(
        { success: false, error: "Format data gramasi tidak valid." },
        { status: 400 },
      );
    }

    const supabase = createServerSupabaseClient();
    const updates = Object.entries(gramasiMap).map(([id, gram]) =>
      supabase
        .from("komponen_menu")
        .update({ gramasi_g: Number(gram) })
        .eq("id", id),
    );

    await Promise.all(updates);

    return NextResponse.json({
      success: true,
      message: "Standar gramasi berhasil disimpan ke database Supabase.",
    });
  } catch (err) {
    console.error("PATCH /api/menu error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memperbarui gramasi ke database." },
      { status: 500 },
    );
  }
}
