import {
  SERVICE_DAYS,
  SLOT_ORDER,
  TODAY,
  dish,
  gramLeft,
  menuFor,
  trayTotals,
  type Acceptance,
  type Scan,
  type Slot,
} from "./data";

const mean = (a: number[]) =>
  a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;

export function dayStats(
  scans: Scan[],
  acc: Acceptance[],
  date: string,
  schoolId?: string,
) {
  const s = scans.filter(
    (x) => x.date === date && (!schoolId || x.schoolId === schoolId),
  );
  const a = acc.filter(
    (x) => x.date === date && (!schoolId || x.schoolId === schoolId),
  );
  const totals = s.map((x) => trayTotals(x.items));
  return {
    count: s.length,
    kg: totals.reduce((t, x) => t + x.kg, 0),
    pct: mean(totals.map((t) => t.pct)),
    kkal: totals.reduce((t, x) => t + x.kkal, 0),
    acceptance: a.length
      ? a.reduce((t, x) => t + x.avg * x.n, 0) / a.reduce((t, x) => t + x.n, 0)
      : 0,
    scans: s,
  };
}

export function slotBreakdown(scans: Scan[], date: string) {
  const menu = menuFor(date);
  const s = scans.filter((x) => x.date === date);
  return SLOT_ORDER.map((slot) => {
    const id = menu.find((m) => dish(m).slot === slot)!;
    const vals = s.flatMap((x) =>
      x.items.filter((it) => it.slot === slot).map((it) => it.pct),
    );
    return { slot, dishId: id, pct: mean(vals) };
  });
}

export function trend(scans: Scan[], days = 7, schoolId?: string) {
  const allDates = [...new Set([...SERVICE_DAYS, ...scans.map((s) => s.date)])].sort();
  const ds = allDates.slice(-days);
  return ds.map((d) => {
    const s = scans.filter(
      (x) => x.date === d && (!schoolId || x.schoolId === schoolId),
    );
    return { date: d, pct: mean(s.map((x) => trayTotals(x.items).pct)) };
  });
}

export type DishRow = {
  dishId: string;
  served: number; // berapa hari disajikan
  trays: number;
  pct: number;
  kg: number;
  acceptance: number;
  delta: number; // perubahan % sisa: paruh akhir vs paruh awal periode
};

export function dishTable(
  scans: Scan[],
  acc: Acceptance[],
  days: string[],
  schoolId?: string,
): DishRow[] {
  const set = new Set(days);
  const s = scans.filter(
    (x) => set.has(x.date) && (!schoolId || x.schoolId === schoolId),
  );
  const a = acc.filter(
    (x) => set.has(x.date) && (!schoolId || x.schoolId === schoolId),
  );
  const mid = days[Math.floor(days.length / 2)];
  const map = new Map<
    string,
    {
      dates: Set<string>;
      pcts: number[];
      early: number[];
      late: number[];
      g: number;
    }
  >();
  for (const sc of s)
    for (const it of sc.items) {
      const m = map.get(it.dishId) ?? {
        dates: new Set(),
        pcts: [],
        early: [],
        late: [],
        g: 0,
      };
      m.dates.add(sc.date);
      m.pcts.push(it.pct);
      (sc.date < mid ? m.early : m.late).push(it.pct);
      m.g += gramLeft(it);
      map.set(it.dishId, m);
    }
  return [...map.entries()]
    .map(([id, m]) => {
      const aa = a.filter((x) => x.dishId === id);
      const n = aa.reduce((t, x) => t + x.n, 0);
      return {
        dishId: id,
        served: m.dates.size,
        trays: m.pcts.length,
        pct: mean(m.pcts),
        kg: m.g / 1000,
        acceptance: n ? aa.reduce((t, x) => t + x.avg * x.n, 0) / n : 0,
        delta:
          m.early.length && m.late.length ? mean(m.late) - mean(m.early) : 0,
      };
    })
    .sort((x, y) => y.pct - x.pct);
}

export const CATEGORY_OF: Record<Slot, string> = {
  pokok: "Makanan pokok",
  hewani: "Lauk hewani",
  nabati: "Lauk nabati",
  sayur: "Sayur",
  buah: "Buah",
};

/** Rekap per tanggal x kategori pangan (kg), sesuai muatan Pasal 6 */
export function recap(
  scans: Scan[],
  acc: Acceptance[],
  days: string[],
  schoolId?: string,
) {
  const rows: {
    date: string;
    category: string;
    menu: string;
    kg: number;
    trays: number;
    acceptance: number;
  }[] = [];
  for (const d of days) {
    const s = scans.filter(
      (x) => x.date === d && (!schoolId || x.schoolId === schoolId),
    );
    if (!s.length) continue;
    for (const slot of SLOT_ORDER) {
      const items = s.flatMap((x) => x.items.filter((it) => it.slot === slot));
      if (!items.length) continue;
      const ids = [...new Set(items.map((i) => i.dishId))];
      const aa = acc.filter(
        (x) =>
          x.date === d &&
          ids.includes(x.dishId) &&
          (!schoolId || x.schoolId === schoolId),
      );
      const n = aa.reduce((t, x) => t + x.n, 0);
      rows.push({
        date: d,
        category: CATEGORY_OF[slot],
        menu: ids.map((i) => dish(i).name).join(", "),
        kg: items.reduce((t, it) => t + gramLeft(it), 0) / 1000,
        trays: s.length,
        acceptance: n ? aa.reduce((t, x) => t + x.avg * x.n, 0) / n : 0,
      });
    }
  }
  return rows;
}

export const lastDays = (n: number, scans?: Scan[]) => {
  if (scans && scans.length > 0) {
    const dates = [...new Set([...SERVICE_DAYS, ...scans.map((s) => s.date)])].sort();
    return dates.slice(-n);
  }
  return SERVICE_DAYS.slice(-n);
};
export { TODAY };
