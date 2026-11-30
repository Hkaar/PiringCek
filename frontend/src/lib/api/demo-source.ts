import {
  SEED_ACCEPTANCE,
  SEED_SCANS,
  estimate,
  menuFor,
  type Acceptance,
  type Scan,
} from "@/lib/data";
import type { AnalyzeRequest, DataSource } from "./contract";

const KEY = "piringcek:demo:v1";

type Mine = { scans: Scan[]; acceptance: Acceptance[] };

function readMine(): Mine {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return { scans: p.scans ?? [], acceptance: p.acceptance ?? [] };
    }
  } catch {}
  return { scans: [], acceptance: [] };
}

function writeMine(mine: Mine) {
  try {
    localStorage.setItem(KEY, JSON.stringify(mine));
  } catch {
    // kuota penuh: simpan tanpa foto
    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({
          scans: mine.scans.map(({ photo, ...s }) => s),
          acceptance: mine.acceptance,
        }),
      );
    } catch {}
  }
}

function dataUrlToBlob(dataUrl: string): Blob {
  try {
    const parts = dataUrl.split(",");
    const mime = parts[0].match(/:(.*?);/)?.[1] || "image/jpeg";
    const binary = atob(parts[1]);
    const array = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      array[i] = binary.charCodeAt(i);
    }
    return new Blob([array], { type: mime });
  } catch {
    return new Blob([], { type: "image/jpeg" });
  }
}

/** Browser-only source: seeded sample data plus whatever the user adds. */
export const demoSource: DataSource = {
  kind: "demo",

  async load() {
    try {
      const [resScans, resAcceptance] = await Promise.all([
        fetch("/api/scans"),
        fetch("/api/acceptance"),
      ]);
      if (resScans.ok && resAcceptance.ok) {
        const dbScans = await resScans.json();
        const dbAcceptance = await resAcceptance.json();
        if (Array.isArray(dbScans) && Array.isArray(dbAcceptance)) {
          return {
            scans: dbScans,
            acceptance: dbAcceptance,
          };
        }
      }
    } catch (e) {
      console.warn("Gagal membaca data dari API Supabase:", e);
    }

    const mine = readMine();
    return {
      scans: mine.scans,
      acceptance: mine.acceptance,
    };
  },

  async saveScan(scan) {
    const mine = readMine();
    writeMine({ ...mine, scans: [...mine.scans, scan] });
    try {
      const res = await fetch("/api/scans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(scan),
      });
      if (res.ok) {
        const saved = await res.json();
        return saved;
      }
    } catch (e) {
      console.warn("Gagal menyimpan scan ke database Supabase:", e);
    }
    return scan;
  },

  async saveAcceptance(rows) {
    const mine = readMine();
    writeMine({ ...mine, acceptance: [...mine.acceptance, ...rows] });
  },

  async analyze({ photo, schoolId, date, menu }: AnalyzeRequest) {
    const activeMenu = menu && menu.length >= 5 ? menu : menuFor(date);

    // Jika ada foto, panggil endpoint AI Vision Gemini di /api/analyze
    if (photo) {
      try {
        const form = new FormData();
        form.set("schoolId", schoolId);
        form.set("date", date);
        form.set("menu", JSON.stringify(activeMenu));
        const blob = photo.startsWith("data:")
          ? dataUrlToBlob(photo)
          : await (await fetch(photo)).blob();
        form.set("photo", blob, "tray.jpg");

        const res = await fetch("/api/analyze", {
          method: "POST",
          body: form,
        });

        if (res.ok) {
          const data = await res.json();
          if (data.items && Array.isArray(data.items)) {
            return {
              items: data.items,
              confidence: data.confidence || "Sedang",
              isOmpreng: data.isOmpreng !== false,
              trayDetected: data.trayDetected !== false,
              warning: data.warning,
              notes: data.notes,
            };
          }
        }
      } catch (err) {
        console.warn("Gagal menganalisis via /api/analyze, beralih ke simulasi cerdas:", err);
      }
    }

    let x = Date.now() % 100000;
    const r = () => ((x = (x * 16807) % 2147483647) - 1) / 2147483646;
    const items = estimate(activeMenu, schoolId, r);
    // B4: Golden path konsisten untuk demo tanpa foto
    if (!photo) {
      const fixed: Record<string, number> = {
        pokok: 15,
        hewani: 10,
        nabati: 30,
        sayur: 72,
        buah: 5,
      };
      items.forEach((it) => {
        if (fixed[it.slot] !== undefined) {
          it.pct = fixed[it.slot];
        }
      });
    }
    return { items, confidence: photo ? "Sedang" : "Tinggi", isOmpreng: true, trayDetected: true };
  },

  async reset() {
    try {
      localStorage.removeItem(KEY);
    } catch {}
  },
};
