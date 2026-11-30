"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, Pencil } from "lucide-react";
import { useStore } from "@/lib/store";
import {
  SCHOOLS,
  fmt,
  fmtDate,
  fmtTime,
  school,
  trayTotals,
  dish,
} from "@/lib/data";
import { Tray } from "@/components/Tray";
import { LevelBadge, PageHead } from "@/components/ui";

export default function Page() {
  return (
    <Suspense>
      <Riwayat />
    </Suspense>
  );
}

function Riwayat() {
  const params = useSearchParams();
  const router = useRouter();
  const { scans } = useStore();
  const sch = params.get("sekolah") ?? "";
  const [limit, setLimit] = useState(30);

  const list = useMemo(
    () =>
      scans
        .filter((s) => !sch || s.schoolId === sch)
        .sort((a, b) => (a.at < b.at ? 1 : -1)),
    [scans, sch],
  );
  const shown = list.slice(0, limit);
  const groups = useMemo(() => {
    const m = new Map<string, typeof shown>();
    shown.forEach((s) => m.set(s.date, [...(m.get(s.date) ?? []), s]));
    return [...m.entries()];
  }, [shown]);

  return (
    <>
      <PageHead
        title="Riwayat scan"
        desc="Setiap ompreng yang sudah difoto, terbaru di atas."
      />
      <div
        className="mb-4 flex flex-wrap gap-2"
        role="group"
        aria-label="Saring menurut sekolah"
      >
        {[{ id: "", name: "Semua sekolah" }, ...SCHOOLS].map((s) => (
          <button
            key={s.id}
            onClick={() =>
              router.replace(s.id ? `/riwayat/?sekolah=${s.id}` : "/riwayat/")
            }
            aria-pressed={sch === s.id}
            className={`min-h-[44px] rounded-full border px-4 text-[14px] font-semibold transition-colors ${
              sch === s.id
                ? "border-brand bg-brand text-brand-ink"
                : "border-line bg-panel text-ink-2 hover:text-ink"
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>
      <p role="status" className="mb-4 text-[14px] text-ink-2">
        {shown.length} scan ditampilkan
      </p>

      {groups.length === 0 && (
        <div className="panel px-6 py-12 text-center">
          <h2 className="text-lg font-bold">Belum ada scan untuk sekolah ini</h2>
          <Link href={`/scan/?sekolah=${sch}`} className="btn btn-primary mt-5">
            Scan ompreng
          </Link>
        </div>
      )}

      <div className="space-y-7">
        {groups.map(([date, items]) => (
          <section key={date}>
            <h2 className="mb-2.5 text-[14px] font-bold text-ink-2">
              {fmtDate(date, {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </h2>
            <ul className="panel divide-y divide-line overflow-hidden">
              {items.map((s, i) => {
                const t = trayTotals(s.items);
                const worst = [...s.items].sort((a, b) => b.pct - a.pct)[0];
                return (
                  <li key={s.id}>
                    <Link
                      href={`/riwayat/detail/?id=${s.id}`}
                      className="flex items-center gap-3.5 px-3.5 py-3 hover:bg-sunken/70 md:gap-5 md:px-4"
                    >
                      <div className="w-[84px] shrink-0 overflow-hidden rounded-md md:w-[104px]">
                        <Tray
                          items={s.items}
                          overlay
                          labels={false}
                          photo={s.photo}
                          seed={i + 3}
                          className="h-auto w-full"
                          title=""
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-semibold">
                          {school(s.schoolId).name}
                        </div>
                        <div className="num text-[13px] text-ink-3">
                          {fmtTime(s.at)} WITA
                        </div>
                        <div className="num truncate text-[13px] text-ink-2">
                          Sisa terbanyak: {dish(worst.dishId).name} {worst.pct}%
                        </div>
                        {s.corrected && (
                          <span className="mt-1 inline-flex items-center gap-1 text-[12px] font-semibold text-info">
                            <Pencil className="h-3 w-3" aria-hidden /> Dikoreksi
                            manual
                          </span>
                        )}
                      </div>
                      <div className="hidden text-right sm:block">
                        <div className="num text-[17px] font-extrabold">
                          {fmt(t.pct)}%
                        </div>
                        <div className="num text-[13px] text-ink-3">
                          {fmt(t.gram)} g sisa
                        </div>
                      </div>
                      <div className="hidden md:block">
                        <LevelBadge pct={t.pct} compact />
                      </div>
                      <ChevronRight
                        className="h-4 w-4 shrink-0 text-ink-3"
                        aria-hidden
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      {list.length > limit && (
        <div className="mt-6 text-center">
          <button
            className="btn btn-outline"
            onClick={() => setLimit((l) => l + 30)}
          >
            Tampilkan 30 lagi{" "}
            <span className="num text-ink-3">
              ({fmt(list.length - limit)} tersisa)
            </span>
          </button>
        </div>
      )}
    </>
  );
}
