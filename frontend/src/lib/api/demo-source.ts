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

/** Browser-only source: seeded sample data plus whatever the user adds. */
export const demoSource: DataSource = {
  kind: "demo",

  async load() {
    const mine = readMine();
    return {
      scans: [...SEED_SCANS, ...mine.scans],
      acceptance: [...SEED_ACCEPTANCE, ...mine.acceptance],
    };
  },

  async saveScan(scan) {
    const mine = readMine();
    writeMine({ ...mine, scans: [...mine.scans, scan] });
    return scan;
  },

  async saveAcceptance(rows) {
    const mine = readMine();
    writeMine({ ...mine, acceptance: [...mine.acceptance, ...rows] });
  },

  async analyze({ photo, schoolId, date }: AnalyzeRequest) {
    let x = Date.now() % 100000;
    const r = () => ((x = (x * 16807) % 2147483647) - 1) / 2147483646;
    const items = estimate(menuFor(date), schoolId, r);
    // ompreng pertama di golden path: sayur sop 72%
    const nth =
      [...SEED_SCANS, ...readMine().scans].filter(
        (s) => s.date === date && s.schoolId === schoolId,
      ).length + 1;
    if (nth === 1 && schoolId === "sdn2-pemecutan" && !photo) {
      const fixed: Record<string, number> = {
        pokok: 15,
        hewani: 10,
        nabati: 30,
        sayur: 72,
        buah: 5,
      };
      items.forEach((it) => (it.pct = fixed[it.slot]));
    }
    return { items, confidence: photo ? "Sedang" : "Tinggi" };
  },

  async reset() {
    try {
      localStorage.removeItem(KEY);
    } catch {}
  },
};
