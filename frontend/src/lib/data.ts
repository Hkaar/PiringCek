// Data contoh (fiktif) untuk Mode Demo PiringCek.
// Nilai gizi adalah nilai contoh per 100 g; rujukan resmi: Tabel Komposisi Pangan Indonesia (TKPI).

export type Slot = "pokok" | "hewani" | "nabati" | "sayur" | "buah";
export type Confidence = "Tinggi" | "Sedang" | "Rendah";

export const SLOT_LABEL: Record<Slot, string> = {
  pokok: "Makanan pokok",
  hewani: "Lauk hewani",
  nabati: "Lauk nabati",
  sayur: "Sayur",
  buah: "Buah",
};
export const SLOT_ORDER: Slot[] = [
  "pokok",
  "hewani",
  "nabati",
  "sayur",
  "buah",
];

export type Dish = {
  id: string;
  name: string;
  slot: Slot;
  gram: number; // gramasi per porsi
  portion?: string; // keterangan porsi (mis. "1 buah")
  kkal: number; // per 100 g
  protein: number; // g per 100 g
  base: number; // rata-rata % sisa (untuk data contoh)
  isArchived?: boolean; // apakah diarsipkan / dinonaktifkan
};

export const DISHES: Dish[] = [
  {
    id: "nasi-putih",
    name: "Nasi putih",
    slot: "pokok",
    gram: 150,
    kkal: 180,
    protein: 3,
    base: 14,
  },
  {
    id: "nasi-kuning",
    name: "Nasi kuning",
    slot: "pokok",
    gram: 150,
    kkal: 190,
    protein: 3.3,
    base: 11,
  },
  {
    id: "ayam-goreng",
    name: "Ayam goreng",
    slot: "hewani",
    gram: 60,
    kkal: 260,
    protein: 27,
    base: 9,
  },
  {
    id: "telur-rebus",
    name: "Telur rebus",
    slot: "hewani",
    gram: 55,
    portion: "1 butir",
    kkal: 154,
    protein: 12.4,
    base: 13,
  },
  {
    id: "tongkol-balado",
    name: "Tongkol balado",
    slot: "hewani",
    gram: 60,
    kkal: 180,
    protein: 22,
    base: 24,
  },
  {
    id: "tempe-orek",
    name: "Tempe orek",
    slot: "nabati",
    gram: 40,
    kkal: 215,
    protein: 14,
    base: 27,
  },
  {
    id: "tahu-bacem",
    name: "Tahu bacem",
    slot: "nabati",
    gram: 40,
    kkal: 150,
    protein: 10,
    base: 31,
  },
  {
    id: "sayur-sop",
    name: "Sayur sop",
    slot: "sayur",
    gram: 80,
    kkal: 28,
    protein: 1.2,
    base: 69,
  },
  {
    id: "tumis-kangkung",
    name: "Tumis kangkung",
    slot: "sayur",
    gram: 70,
    kkal: 45,
    protein: 2.5,
    base: 51,
  },
  {
    id: "sayur-bening",
    name: "Sayur bening bayam",
    slot: "sayur",
    gram: 80,
    kkal: 22,
    protein: 1.8,
    base: 37,
  },
  {
    id: "pisang",
    name: "Pisang",
    slot: "buah",
    gram: 100,
    portion: "1 buah",
    kkal: 92,
    protein: 1,
    base: 6,
  },
  {
    id: "semangka",
    name: "Semangka",
    slot: "buah",
    gram: 120,
    portion: "1 potong",
    kkal: 30,
    protein: 0.6,
    base: 9,
  },
  {
    id: "jeruk",
    name: "Jeruk",
    slot: "buah",
    gram: 110,
    portion: "1 buah",
    kkal: 45,
    protein: 0.9,
    base: 19,
  },
];
export const dish = (id: string): Dish => {
  const found = DISHES.find((d) => d.id === id);
  if (found) return found;
  return {
    id,
    name: id
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" "),
    slot: "sayur",
    gram: 80,
    kkal: 50,
    protein: 3,
    base: 20,
  };
};

export const registerDish = (d: Dish) => {
  const idx = DISHES.findIndex((x) => x.id === d.id);
  if (idx >= 0) DISHES[idx] = d;
  else DISHES.push(d);
};

export type School = {
  id: string;
  name: string;
  level: string;
  recipients: number;
  bias: number;
  sppgId?: string;
};
export const SCHOOLS: School[] = [
  {
    id: "sdn2-pemecutan",
    name: "SDN 2 Pemecutan",
    level: "SD",
    recipients: 412,
    bias: 4,
    sppgId: "sppg-denpasar-barat-03",
  },
  {
    id: "sdn5-dauhpuri",
    name: "SDN 5 Dauh Puri",
    level: "SD",
    recipients: 356,
    bias: 0,
    sppgId: "sppg-denpasar-barat-03",
  },
  {
    id: "smpn3-denpasar",
    name: "SMPN 3 Denpasar",
    level: "SMP",
    recipients: 684,
    bias: -5,
    sppgId: "sppg-denpasar-barat-03",
  },
];
export const school = (id: string) => SCHOOLS.find((s) => s.id === id)!;

export const SPPG = "SPPG Denpasar Barat 03";

// ---------- Jadwal menu ----------
export const MENU_ROTATION: string[][] = [
  ["nasi-putih", "ayam-goreng", "tempe-orek", "sayur-sop", "pisang"],
  ["nasi-putih", "telur-rebus", "tahu-bacem", "tumis-kangkung", "semangka"],
  ["nasi-kuning", "tongkol-balado", "tempe-orek", "sayur-bening", "jeruk"],
  ["nasi-putih", "ayam-goreng", "tahu-bacem", "sayur-sop", "semangka"],
  ["nasi-putih", "telur-rebus", "tempe-orek", "tumis-kangkung", "pisang"],
  ["nasi-kuning", "ayam-goreng", "tahu-bacem", "sayur-bening", "jeruk"],
];

// "Hari ini" untuk Mode Demo
export const TODAY = "2026-11-26";

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Hari layanan MBG (Senin–Sabtu) mundur dari TODAY */
export const SERVICE_DAYS: string[] = (() => {
  const out: string[] = [];
  const d = new Date(TODAY + "T08:00:00");
  while (out.length < 26) {
    if (d.getDay() !== 0) out.unshift(iso(d));
    d.setDate(d.getDate() - 1);
  }
  return out;
})();

export const menuFor = (date: string): string[] => {
  const d = new Date(date + "T08:00:00");
  const dayOfWeek = d.getDay() === 0 ? 7 : d.getDay(); // 1=Senin ... 7=Minggu
  return MENU_ROTATION[(dayOfWeek - 1) % MENU_ROTATION.length];
};

// ---------- Scan ----------
export type BoundingBox = {
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
};
export type ScanItem = {
  dishId: string;
  slot: Slot;
  pct: number;
  box?: BoundingBox;
  // Deteksi & Verifikasi AI Vision
  detected?: boolean;
  matched?: boolean;
  detectedFood?: string;
  status?: "sesuai" | "berbeda" | "kosong" | "tidak_terdeteksi";
  reason?: string;
};
export type Scan = {
  id: string;
  at: string; // ISO datetime
  date: string;
  schoolId: string;
  sppgId?: string;
  items: ScanItem[];
  confidence: Confidence;
  corrected: boolean;
  photo?: string; // data URL (hanya scan dari unggahan)
};

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));

export function estimate(
  dishIds: string[],
  schoolId: string,
  r: () => number,
): ScanItem[] {
  const s = school(schoolId);
  return dishIds.map((id) => {
    const d = dish(id);
    const noise = (r() + r() + r() - 1.5) * 26;
    return {
      dishId: id,
      slot: d.slot,
      pct: Math.round(clamp(d.base + s.bias + noise, 0, 100)),
    };
  });
}

export const SEED_SCANS: Scan[] = (() => {
  const r = rng(20261126);
  const out: Scan[] = [];
  SERVICE_DAYS.forEach((date, di) => {
    SCHOOLS.forEach((s, si) => {
      const n =
        date === TODAY
          ? si === 0
            ? 0
            : si === 1
              ? 14
              : 17
          : 12 + Math.floor(r() * 6);
      for (let k = 0; k < n; k++) {
        const minutes = 11 * 60 + 40 + si * 35 + k * 3;
        const at = `${date}T${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}:00+08:00`;
        const c = r();
        out.push({
          id: `s${di}-${si}-${k}`,
          at,
          date,
          schoolId: s.id,
          items: estimate(menuFor(date), s.id, r),
          confidence: c > 0.18 ? "Tinggi" : c > 0.04 ? "Sedang" : "Rendah",
          corrected: r() < 0.08,
        });
      }
    });
  });
  return out;
})();

// Daya terima (rata-rata kuesioner skala 1–5) per hari, sekolah, menu
export type Acceptance = {
  date: string;
  schoolId: string;
  dishId: string;
  avg: number;
  n: number;
};
export const SEED_ACCEPTANCE: Acceptance[] = (() => {
  const r = rng(77);
  const out: Acceptance[] = [];
  SERVICE_DAYS.forEach((date) =>
    SCHOOLS.forEach((s) =>
      menuFor(date).forEach((id) => {
        const d = dish(id);
        const avg = clamp(
          4.85 - (d.base + s.bias) / 21 + (r() - 0.5) * 0.5,
          1,
          5,
        );
        out.push({
          date,
          schoolId: s.id,
          dishId: id,
          avg: Math.round(avg * 10) / 10,
          n: 18 + Math.floor(r() * 14),
        });
      }),
    ),
  );
  return out;
})();

// ---------- Perhitungan ----------
export const gramLeft = (it: ScanItem) => (dish(it.dishId).gram * it.pct) / 100;
export const kkalLost = (it: ScanItem) =>
  (gramLeft(it) * dish(it.dishId).kkal) / 100;
export const proteinLost = (it: ScanItem) =>
  (gramLeft(it) * dish(it.dishId).protein) / 100;

export function trayTotals(items: ScanItem[]) {
  const served = items.reduce((a, it) => a + dish(it.dishId).gram, 0);
  const left = items.reduce((a, it) => a + gramLeft(it), 0);
  return {
    gram: left,
    kg: left / 1000,
    pct: served ? (left / served) * 100 : 0,
    kkal: items.reduce((a, it) => a + kkalLost(it), 0),
    protein: items.reduce((a, it) => a + proteinLost(it), 0),
  };
}

export type Level = "low" | "mid" | "high";
export const levelOf = (pct: number): Level =>
  pct <= 20 ? "low" : pct <= 50 ? "mid" : "high";
export const LEVEL_LABEL: Record<Level, string> = {
  low: "Sisa rendah",
  mid: "Sisa sedang",
  high: "Sisa tinggi",
};

// ---------- Format ----------
const nf = (d: number) =>
  new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
export const fmt = (n: number, d = 0) => nf(d).format(n);
export const fmtDate = (
  date: string,
  opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" },
) =>
  new Intl.DateTimeFormat("id-ID", opts).format(new Date(date + "T08:00:00"));
export const fmtDay = (date: string) =>
  new Intl.DateTimeFormat("id-ID", { weekday: "short" }).format(
    new Date(date + "T08:00:00"),
  );
export const fmtTime = (at: string) =>
  new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Makassar",
  }).format(new Date(at));

// ---------- Rekomendasi otomatis ----------
export const RECOMMENDATION: Record<string, string> = {
  "sayur-sop":
    "Kuah sop sering tersisa bersama wortelnya. Coba ganti ke sayur bening jagung, atau kurangi porsi 20 g dan pisahkan kuah dari nasi.",
  "tumis-kangkung":
    "Batang kangkung yang panjang sulit dimakan anak SD. Potong lebih pendek dan kurangi minyak; uji coba di satu sekolah dulu.",
  "tahu-bacem":
    "Rasa bacem yang terlalu manis kurang disukai. Coba tahu goreng tepung tipis dengan gramasi yang sama.",
  "tempe-orek":
    "Tempe orek kering cenderung tersisa di pinggir sekat. Tambah sedikit kecap dan sajikan lebih basah.",
  "sayur-bening":
    "Daya terima cukup baik. Pertahankan, dan pertimbangkan sebagai pengganti sayur sop.",
  "tongkol-balado":
    "Rasa pedas jadi keluhan siswa SD. Sediakan versi tidak pedas untuk jenjang SD.",
  jeruk:
    "Jeruk yang asam sering ditinggal. Pilih jeruk manis atau ganti ke pepaya pada hari yang sama.",
};
