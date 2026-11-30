"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Check, Minus, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { dishTable, lastDays } from "@/lib/agg";
import {
  RECOMMENDATION,
  SCHOOLS,
  SLOT_LABEL,
  dish,
  fmt,
  fmtDate,
  levelOf,
} from "@/lib/data";
import { LevelBar, LevelGlyph, PageHead } from "@/components/ui";

const PERIODS = [
  { id: 6, label: "6 hari layanan" },
  { id: 12, label: "2 minggu" },
  { id: 26, label: "Sebulan" },
];

export default function Insight() {
  const { scans, acceptance, remote } = useStore();
  const [period, setPeriod] = useState(6);
  const [sch, setSch] = useState("");
  const [tried, setTried] = useState<Record<string, boolean>>({});
  const [dbSaran, setDbSaran] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!remote) return;
    fetch("/api/insight/saran")
      .then((res) => (res.ok ? res.json() : []))
      .then((data: Array<{ komponen_menu_id: string; status: string; isi?: string }>) => {
        if (Array.isArray(data)) {
          const mapTried: Record<string, boolean> = {};
          const mapIsi: Record<string, string> = {};
          data.forEach((s) => {
            if (s.status === "dicoba" || s.status === "diterapkan") {
              mapTried[s.komponen_menu_id] = true;
            }
            if (s.isi) {
              mapIsi[s.komponen_menu_id] = s.isi;
            }
          });
          setTried(mapTried);
          setDbSaran(mapIsi);
        }
      })
      .catch(() => {});
  }, [remote]);

  const handleMarkTried = async (dishId: string) => {
    setTried((prev) => ({ ...prev, [dishId]: true }));
    if (!remote) return;
    try {
      await fetch("/api/insight/saran", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dishId, status: "dicoba" }),
      });
    } catch {}
  };

  const days = useMemo(() => lastDays(period, scans), [period, scans]);
  const rows = useMemo(
    () => dishTable(scans, acceptance, days, sch || undefined),
    [scans, acceptance, days, sch],
  );
  const recs = useMemo(
    () =>
      rows
        .filter((r) => (dbSaran[r.dishId] || RECOMMENDATION[r.dishId]) && r.pct > 25)
        .slice(0, 3),
    [rows, dbSaran],
  );
  const txt = { low: "text-low", mid: "text-mid", high: "text-high" };

  return (
    <>
      <PageHead
        title="Analisis menu"
        desc={`Menu mana yang paling sering tersisa di ompreng, ${fmtDate(days[0])} sampai ${fmtDate(days[days.length - 1], { day: "numeric", month: "short", year: "numeric" })}.`}
      />

      <div className="mb-6 flex flex-wrap items-end gap-3">
        <div
          role="group"
          aria-label="Periode"
          className="inline-flex rounded-md border border-line bg-panel p-1"
        >
          {PERIODS.map((p) => (
            <button
              key={p.id}
              onClick={() => setPeriod(p.id)}
              aria-pressed={period === p.id}
              className={`min-h-[38px] rounded-[7px] px-3.5 text-[14px] font-semibold transition-colors ${
                period === p.id ? "bg-ink text-bg" : "text-ink-2 hover:text-ink"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div>
          <label htmlFor="sch" className="sr-only">
            Sekolah
          </label>
          <select
            id="sch"
            value={sch}
            onChange={(e) => setSch(e.target.value)}
            className="field w-auto min-w-[200px] font-semibold"
          >
            <option value="">Semua sekolah</option>
            {SCHOOLS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {recs.length > 0 && (
        <section aria-labelledby="rek" className="mb-7">
          <h2
            id="rek"
            className="mb-3 flex items-center gap-2 text-[17px] font-bold"
          >
            <Sparkles className="h-[18px] w-[18px] text-info" aria-hidden />{" "}
            Saran perbaikan menu
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {recs.map((r, i) => (
              <article
                key={r.dishId}
                className={`rounded-lg border border-line p-5 ${i === 0 ? "bg-panel md:col-span-2 lg:grid lg:grid-cols-[minmax(0,15rem)_1fr] lg:gap-8" : "bg-panel/60"}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[16px] font-bold">
                      {dish(r.dishId).name}
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded bg-info-soft px-2 py-0.5 text-[11px] font-bold text-info">
                      <Sparkles className="h-3 w-3" /> Saran AI
                    </span>
                  </div>
                  <div
                    className={`num mt-1 flex items-baseline gap-1.5 font-extrabold ${txt[levelOf(r.pct)]} ${i === 0 ? "text-[40px] leading-none" : "text-[24px]"}`}
                  >
                    {fmt(r.pct)}%
                    <span className="text-[13px] font-semibold text-ink-3">
                      rata-rata tersisa
                    </span>
                  </div>
                </div>
                <div className={i === 0 ? "mt-3 lg:mt-0" : "mt-2"}>
                  <p
                    className={`${i === 0 ? "text-[16.5px] leading-relaxed" : "text-[14.5px]"} max-w-[64ch] text-ink-2`}
                  >
                    {dbSaran[r.dishId] || RECOMMENDATION[r.dishId]}
                  </p>
                  <p className="num mt-2 text-[13px] text-ink-3">
                    Dasar: {fmt(r.trays)} ompreng, {fmt(r.kg, 1)} kg sisa, daya
                    terima {fmt(r.acceptance, 1)}/5.
                  </p>
                  <div className="mt-3">
                    <button
                      onClick={() => handleMarkTried(r.dishId)}
                      disabled={tried[r.dishId]}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-semibold transition-all ${
                        tried[r.dishId]
                          ? "bg-accent-soft text-accent cursor-default border border-accent/20"
                          : "btn btn-outline hover:bg-ink hover:text-bg text-ink"
                      }`}
                    >
                      {tried[r.dishId] ? (
                        <>
                          <Check className="h-4 w-4" aria-hidden /> Ditandai Dicoba
                        </>
                      ) : (
                        "Tandai dicoba"
                      )}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-2.5 text-[12.5px] text-ink-3">
            Saran ini disusun dari data sisa dan daya terima. Keputusan menu
            tetap di tangan ahli gizi.
          </p>
        </section>
      )}

      <section aria-labelledby="tbl" className="panel overflow-hidden">
        <h2 id="tbl" className="px-5 pb-1 pt-5 text-[17px] font-bold">
          Semua menu
        </h2>
        <p className="px-5 text-[13.5px] text-ink-3">
          Diurutkan dari persen sisa tertinggi.
        </p>
        <div
          className="mt-3 overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label="Tabel semua menu, geser untuk melihat kolom lain"
        >
          <table className="w-full min-w-[720px] text-left text-[14.5px]">
            <thead>
              <tr className="border-y border-line bg-sunken/60 text-[12.5px] font-semibold text-ink-2">
                <th scope="col" className="px-5 py-2.5">
                  Menu
                </th>
                <th scope="col" className="px-3 py-2.5 text-right">
                  Disajikan
                </th>
                <th scope="col" className="w-[30%] px-3 py-2.5">
                  Rata-rata sisa
                </th>
                <th scope="col" className="px-3 py-2.5 text-right">
                  Daya terima
                </th>
                <th scope="col" className="px-5 py-2.5">
                  Tren
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => {
                const lv = levelOf(r.pct);
                const up = r.delta > 1.5,
                  down = r.delta < -1.5;
                return (
                  <tr key={r.dishId} className="hover:bg-sunken/40">
                    <th scope="row" className="px-5 py-3 font-semibold">
                      {dish(r.dishId).name}
                      <div className="text-[12.5px] font-normal text-ink-3">
                        {SLOT_LABEL[dish(r.dishId).slot]}
                      </div>
                    </th>
                    <td className="num px-3 py-3 text-right">{r.served}×</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        <LevelBar pct={r.pct} className="flex-1" />
                        <span
                          className={`num inline-flex w-[52px] items-center justify-end gap-1 font-bold ${txt[lv]}`}
                        >
                          <LevelGlyph pct={r.pct} />
                          {fmt(r.pct)}%
                        </span>
                      </div>
                    </td>
                    <td className="num px-3 py-3 text-right font-semibold">
                      {fmt(r.acceptance, 1)}
                      <span className="font-normal text-ink-3">/5</span>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`num inline-flex items-center gap-1 text-[13.5px] font-semibold ${up ? "text-high" : down ? "text-low" : "text-ink-3"}`}
                      >
                        {up ? (
                          <ArrowUpRight className="h-4 w-4" aria-hidden />
                        ) : down ? (
                          <ArrowDownRight className="h-4 w-4" aria-hidden />
                        ) : (
                          <Minus className="h-4 w-4" aria-hidden />
                        )}
                        {up
                          ? `Naik ${fmt(r.delta)} poin`
                          : down
                            ? `Turun ${fmt(-r.delta)} poin`
                            : "Stabil"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
