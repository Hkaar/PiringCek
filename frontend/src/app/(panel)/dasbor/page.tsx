"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Camera,
  ChevronRight,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { dayStats, dishTable, lastDays, slotBreakdown, trend } from "@/lib/agg";
import {
  SCHOOLS,
  SERVICE_DAYS,
  SLOT_LABEL,
  TODAY,
  dish,
  fmt,
  fmtDate,
  fmtDay,
  menuFor,
  levelOf,
} from "@/lib/data";
import { SlotBars, TrendChart } from "@/components/charts";
import { LevelBadge, PageHead } from "@/components/ui";

export default function Dasbor() {
  const { scans, acceptance } = useStore();

  // Tanggal riil hari ini (format YYYY-MM-DD lokal)
  const realToday = useMemo(() => new Date().toLocaleDateString("sv-SE"), []);

  // Tentukan tanggal aktif dasbor:
  // Jika ada data scan pada tanggal hari ini (realToday), gunakan realToday.
  // Jika tidak, gunakan tanggal scan terbaru yang ada di database.
  // Jika belum ada data sama sekali, gunakan TODAY (demo).
  const activeDate = useMemo(() => {
    if (scans.some((s) => s.date === realToday)) {
      return realToday;
    }
    if (scans.length > 0) {
      const dates = [...new Set(scans.map((s) => s.date))].sort();
      return dates[dates.length - 1];
    }
    return TODAY;
  }, [scans, realToday]);

  // Cari tanggal sebelum activeDate untuk komparasi delta KPI
  const prevDate = useMemo(() => {
    const allDates = [...new Set([...SERVICE_DAYS, ...scans.map((s) => s.date)])].sort();
    const idx = allDates.indexOf(activeDate);
    if (idx > 0) {
      return allDates[idx - 1];
    }
    return SERVICE_DAYS[SERVICE_DAYS.length - 2];
  }, [scans, activeDate]);

  const today = useMemo(
    () => dayStats(scans, acceptance, activeDate),
    [scans, acceptance, activeDate],
  );
  const yesterday = useMemo(
    () => dayStats(scans, acceptance, prevDate),
    [scans, acceptance, prevDate],
  );
  const slots = useMemo(() => slotBreakdown(scans, activeDate), [scans, activeDate]);
  const tr = useMemo(() => trend(scans, 7), [scans]);
  const worst = useMemo(
    () => dishTable(scans, acceptance, lastDays(6, scans)).slice(0, 3),
    [scans, acceptance],
  );
  const menu = menuFor(activeDate);
  const top = [...slots].sort((a, b) => b.pct - a.pct)[0];

  const kpis = [
    {
      label: "Ompreng di-scan hari ini",
      value: fmt(today.count),
      unit: "ompreng",
      diff: today.count - yesterday.count,
      diffUnit: "",
      good: "up",
    },
    {
      label: "Total sisa",
      value: fmt(today.kg, 2),
      unit: "kg",
      diff: today.kg - yesterday.kg,
      diffUnit: " kg",
      good: "down",
      d: 2,
    },
    {
      label: "Rata-rata sisa per ompreng",
      value: fmt(today.pct, 1),
      unit: "%",
      diff: today.pct - yesterday.pct,
      diffUnit: " poin",
      good: "down",
      d: 1,
    },
    {
      label: "Skor daya terima",
      value: fmt(today.acceptance, 1),
      unit: "/ 5",
      diff: today.acceptance - yesterday.acceptance,
      diffUnit: "",
      good: "up",
      d: 1,
    },
  ];

  return (
    <>
      <PageHead
        title={activeDate === realToday ? "Ringkasan hari ini" : `Ringkasan layanan (${fmtDate(activeDate, { day: "numeric", month: "short" })})`}
        desc={`${fmtDate(activeDate, { weekday: "long", day: "numeric", month: "long" })}. Menu: ${menu.map((m) => dish(m).name).join(", ")}.`}
      >
        <Link href="/scan/" className="btn btn-primary hidden md:inline-flex">
          <Camera className="h-[18px] w-[18px]" aria-hidden /> Scan ompreng
        </Link>
      </PageHead>

      <section className="dashboard-welcome">
        <div>
          <h2>
            Kenali sisa hari ini.
            <br />
            Siapkan menu yang lebih disukai.
          </h2>
          <p>
            Ompreng sudah kembali? Mulai pencatatan dan temukan komponen yang
            perlu dievaluasi.
          </p>
          <Link href="/scan/" className="btn">
            <Camera size={16} /> Mulai scan ompreng <ChevronRight size={16} />
          </Link>
        </div>
        <img
          src="/images/mbg-tray.jpg"
          alt="Ompreng makanan bergizi, foto ANTARA"
          width="800"
          height="533"
        />
      </section>
      {today.count === 0 ? (
        <section className="panel grid place-items-center px-6 py-14 text-center">
          <Camera className="h-9 w-9 text-ink-3" aria-hidden />
          <h2 className="mt-4 text-xl font-bold">
            Belum ada ompreng yang di-scan hari ini
          </h2>
          <p className="mt-1.5 max-w-[44ch] text-ink-2">
            Mulai dari ompreng pertama yang kembali dari sekolah. Angka di
            halaman ini akan terisi otomatis.
          </p>
          <Link href="/scan/" className="btn btn-primary mt-6">
            <Camera className="h-[18px] w-[18px]" aria-hidden /> Scan ompreng
            pertama
          </Link>
        </section>
      ) : (
        <>
          <section
            aria-label="Angka utama"
            className="panel grid grid-cols-2 divide-line overflow-hidden lg:grid-cols-4 lg:divide-x [&>*:nth-child(-n+2)]:border-b [&>*:nth-child(-n+2)]:border-line lg:[&>*:nth-child(-n+2)]:border-b-0 [&>*:nth-child(odd)]:border-r [&>*:nth-child(odd)]:border-line lg:[&>*:nth-child(odd)]:border-r-0"
          >
            {kpis.map((k) => {
              const better = k.good === "up" ? k.diff > 0 : k.diff < 0;
              const flat = Math.abs(k.diff) < 0.05;
              return (
                <div key={k.label} className="p-4 md:p-5">
                  <div className="text-[13px] font-semibold leading-snug text-ink-2">
                    {k.label}
                  </div>
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span className="num text-[30px] font-extrabold leading-none tracking-[-0.03em] md:text-[36px]">
                      {k.value}
                    </span>
                    <span className="text-[14px] font-semibold text-ink-3">
                      {k.unit}
                    </span>
                  </div>
                  <div
                    className={`mt-2 flex items-center gap-1 text-[12.5px] font-semibold ${flat ? "text-ink-3" : better ? "text-low" : "text-high"}`}
                  >
                    {!flat &&
                      (k.diff > 0 ? (
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                      ) : (
                        <ArrowDownRight className="h-3.5 w-3.5" aria-hidden />
                      ))}
                    <span className="num">
                      {flat
                        ? "Sama dengan kemarin"
                        : `${k.diff > 0 ? "+" : "−"}${fmt(Math.abs(k.diff), k.d ?? 0)}${k.diffUnit} dari kemarin`}
                    </span>
                  </div>
                </div>
              );
            })}
          </section>

          <div className="mt-5 grid gap-5 lg:grid-cols-[1.05fr_1fr]">
            <section className="panel p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-[17px] font-bold">
                    Sisa per komponen hari ini
                  </h2>
                  <p className="mt-0.5 text-[13.5px] text-ink-3">
                    Rata-rata dari {fmt(today.count)} ompreng. Garis putus:
                    batas 20% dan 50%.
                  </p>
                </div>
                <LevelBadge pct={top.pct} />
              </div>
              <div className="mt-5">
                <SlotBars
                  rows={slots.map((s) => ({
                    label: dish(s.dishId).name,
                    sub: SLOT_LABEL[s.slot],
                    pct: s.pct,
                  }))}
                />
              </div>
              <p className="mt-5 rounded-md bg-sunken px-3.5 py-3 text-[14px] text-ink-2">
                <strong className="text-ink">{dish(top.dishId).name}</strong>{" "}
                paling banyak tersisa hari ini, rata-rata{" "}
                <span className="num font-semibold text-ink">
                  {fmt(top.pct)}%
                </span>{" "}
                per ompreng.{" "}
                <Link
                  href="/insight/"
                  className="font-semibold text-brand underline"
                >
                  Lihat saran
                </Link>
              </p>
            </section>

            <section className="panel p-5">
              <h2 className="text-[17px] font-bold">Tren 7 hari layanan</h2>
              <p className="mt-0.5 text-[13.5px] text-ink-3">
                Rata-rata persen sisa per ompreng, semua sekolah.
              </p>
              <div className="mt-4">
                <TrendChart
                  points={tr.map((t) => ({
                    label: fmtDay(t.date),
                    sub: fmtDate(t.date, { day: "numeric" }),
                    pct: t.pct,
                  }))}
                />
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 text-[13.5px]">
                <div>
                  <dt className="text-ink-3">Sisa paling sedikit</dt>
                  <dd className="num font-semibold">
                    {(() => {
                      const b = [...tr].sort((a, b) => a.pct - b.pct)[0];
                      return `${fmtDate(b.date, { weekday: "long", day: "numeric", month: "short" })}, ${fmt(b.pct, 1)}%`;
                    })()}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-3">Sisa paling banyak</dt>
                  <dd className="num font-semibold">
                    {(() => {
                      const b = [...tr].sort((a, b) => b.pct - a.pct)[0];
                      return `${fmtDate(b.date, { weekday: "long", day: "numeric", month: "short" })}, ${fmt(b.pct, 1)}%`;
                    })()}
                  </dd>
                </div>
              </dl>
            </section>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-[1.05fr_1fr]">
            <section className="panel p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-[17px] font-bold">
                  3 menu paling banyak tersisa minggu ini
                </h2>
                <Link
                  href="/insight/"
                  className="text-[14px] font-semibold text-brand hover:underline"
                >
                  Semua menu
                </Link>
              </div>
              <ol className="mt-3 divide-y divide-line">
                {worst.map((w, i) => (
                  <li key={w.dishId} className="flex items-center gap-4 py-3.5">
                    <span className="num grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sunken text-[14px] font-bold text-ink-2">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold">{dish(w.dishId).name}</div>
                      <div className="num text-[13px] text-ink-3">
                        Disajikan {w.served}× · daya terima{" "}
                        {fmt(w.acceptance, 1)}/5
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className={`num text-[20px] font-extrabold ${{ low: "text-low", mid: "text-mid", high: "text-high" }[levelOf(w.pct)]}`}
                      >
                        {fmt(w.pct)}%
                      </div>
                      <div className="text-[12px] text-ink-3">
                        rata-rata sisa
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section className="panel p-5">
              <h2 className="text-[17px] font-bold">
                Per sekolah {activeDate === realToday ? "hari ini" : `(${fmtDate(activeDate, { day: "numeric", month: "short" })})`}
              </h2>
              <ul className="mt-3 divide-y divide-line">
                {SCHOOLS.map((s) => {
                  const st = dayStats(scans, acceptance, activeDate, s.id);
                  return (
                    <li key={s.id}>
                      <Link
                        href={
                          st.count
                            ? `/riwayat/?sekolah=${s.id}`
                            : `/scan/?sekolah=${s.id}`
                        }
                        className="-mx-2 flex min-h-[56px] items-center gap-3 rounded-md px-2 py-2.5 hover:bg-sunken"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-semibold">{s.name}</div>
                          <div className="text-[13px] text-ink-3">
                            {s.recipients} penerima
                          </div>
                        </div>
                        {st.count ? (
                          <div className="num text-right text-[13.5px]">
                            <div className="font-bold">{st.count} ompreng</div>
                            <div className="text-ink-3">
                              {fmt(st.pct, 1)}% · {fmt(st.kg, 2)} kg
                            </div>
                          </div>
                        ) : (
                          <span className="rounded-full bg-accent/15 px-2.5 py-1 text-[12.5px] font-bold text-ink">
                            Belum di-scan
                          </span>
                        )}
                        <ChevronRight
                          className="h-4 w-4 text-ink-3"
                          aria-hidden
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        </>
      )}
    </>
  );
}
