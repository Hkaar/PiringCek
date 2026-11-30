"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { AlertTriangle, Check, Info } from "lucide-react";
import {
  SLOT_LABEL,
  dish,
  fmt,
  gramLeft,
  kkalLost,
  levelOf,
  proteinLost,
  trayTotals,
  type Confidence,
  type ScanItem,
} from "@/lib/data";
import { Tray } from "./Tray";
import { ConfidenceBadge, LevelBadge, LevelBar } from "./ui";

gsap.registerPlugin(useGSAP);

export function ResultView({
  items,
  photo,
  confidence,
  isOmpreng = true,
  warning,
  notes,
  editing = false,
  onChange,
  animate = true,
  seed = 7,
  actions,
}: {
  actions?: React.ReactNode;
  items: ScanItem[];
  photo?: string;
  confidence: Confidence;
  isOmpreng?: boolean;
  warning?: string;
  notes?: string;
  editing?: boolean;
  onChange?: (items: ScanItem[]) => void;
  animate?: boolean;
  seed?: number;
}) {
  const root = useRef<HTMLDivElement>(null);
  const t = trayTotals(items);

  useGSAP(
    () => {
      if (!animate) return;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.from(".tray-overlay rect:first-child", {
          opacity: 0,
          duration: 0.6,
          stagger: 0.12,
        })
          .from(
            ".tray-label",
            { opacity: 0, y: -6, duration: 0.5, stagger: 0.12 },
            "<0.1",
          )
          .from(
            ".result-sum > *",
            { opacity: 0, y: 10, duration: 0.6, stagger: 0.06 },
            "<0.2",
          )
          .from(
            ".result-item",
            { opacity: 0, y: 12, duration: 0.6, stagger: 0.06 },
            "<0.1",
          );
        root.current
          ?.querySelectorAll<SVGTSpanElement>("tspan[data-pct]")
          .forEach((el, i) => {
            const target = Number(el.dataset.pct);
            const o = { v: 0 };
            tl.to(
              o,
              {
                v: target,
                duration: 0.9,
                ease: "power2.out",
                onUpdate: () => (el.textContent = `${Math.round(o.v)}%`),
              },
              0.12 * i,
            );
          });
      });
    },
    { scope: root },
  );

  const set = (slot: string, pct: number) =>
    onChange?.(items.map((it) => (it.slot === slot ? { ...it, pct } : it)));

  return (
    <div
      ref={root}
      className="space-y-4"
    >
      {/* Peringatan jika foto terdeteksi BUKAN ompreng */}
      {!isOmpreng && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-rose-800 dark:text-rose-200 shadow-xs">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-6 w-6 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-extrabold text-[16px] text-rose-900 dark:text-rose-100">
                Peringatan: Foto Terdeteksi BUKAN Baki Ompreng 5 Sekat MBG
              </h4>
              <p className="text-[13.5px] leading-relaxed">
                {warning ||
                  "AI mendeteksi foto yang diunggah bukan nampan baki bersekat Makan Bergizi Gratis (MBG)."}
              </p>
              {notes && (
                <p className="text-[12.5px] font-semibold text-rose-700/80 dark:text-rose-300">
                  Hasil pengamatan AI: {notes}
                </p>
              )}
              <p className="text-[12.5px] text-rose-700 dark:text-rose-300 pt-1">
                Silakan lakukan <strong>Foto Ulang</strong> dengan posisi kamera tegak lurus di atas nampan ompreng 5 sekat. Tombol simpan dinonaktifkan untuk menjaga validitas data MBG.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div>
          <div className="panel overflow-hidden p-3 md:p-4">
            <Tray
              items={items}
              overlay
              photo={photo}
              seed={seed}
              className="h-auto w-full"
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <ConfidenceBadge value={confidence} />
            {!photo ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[12px] font-bold text-amber-600 dark:text-amber-400">
                Simulasi, bukan hasil AI
              </span>
            ) : !isOmpreng ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-[12px] font-bold text-rose-600 dark:text-rose-400">
                Bukan Ompreng MBG
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[12px] font-bold text-emerald-600 dark:text-emerald-400">
                <Check className="h-3.5 w-3.5" /> Baki Ompreng 5 Sekat Terverifikasi
              </span>
            )}
            <span className="text-[13px] text-ink-3">
              {!photo
                ? "Data simulasi golden path ompreng contoh."
                : !isOmpreng
                  ? "Objek bukan baki ompreng bersekat."
                  : confidence === "Tinggi"
                    ? "Sekat & menu terbaca jelas."
                    : confidence === "Sedang"
                      ? "Periksa angka sebelum disimpan."
                      : "Sebaiknya koreksi manual."}
            </span>
          </div>
          {actions && <div className="mt-5 hidden lg:block">{actions}</div>}
        </div>

        <div className="min-w-0">
          <dl className="result-sum panel grid grid-cols-3 divide-x divide-line">
            <div className="p-3 sm:p-4">
              <dt className="text-[12.5px] font-semibold text-ink-2">
                Total sisa
              </dt>
              <dd className="num mt-1 whitespace-nowrap text-[20px] font-extrabold leading-none tracking-[-0.02em] sm:text-[24px]">
                <span className="mr-0.5 text-[0.7em] font-semibold text-ink-3">
                  ≈
                </span>
                {fmt(t.kg, 2)}
                <span className="ml-1 text-[13px] font-semibold text-ink-3">
                  kg
                </span>
              </dd>
              <dd className="num mt-1.5 text-[12.5px] text-ink-3">
                {fmt(t.pct, 0)}% dari porsi
              </dd>
            </div>
            <div className="p-3 sm:p-4">
              <dt className="text-[12.5px] font-semibold text-ink-2">
                Energi hilang
              </dt>
              <dd className="num mt-1 whitespace-nowrap text-[20px] font-extrabold leading-none tracking-[-0.02em] sm:text-[24px]">
                <span className="mr-0.5 text-[0.7em] font-semibold text-ink-3">
                  ≈
                </span>
                {fmt(t.kkal)}
                <span className="ml-1 text-[13px] font-semibold text-ink-3">
                  kkal
                </span>
              </dd>
            </div>
            <div className="p-3 sm:p-4">
              <dt className="text-[12.5px] font-semibold text-ink-2">
                Protein hilang
              </dt>
              <dd className="num mt-1 whitespace-nowrap text-[20px] font-extrabold leading-none tracking-[-0.02em] sm:text-[24px]">
                <span className="mr-0.5 text-[0.7em] font-semibold text-ink-3">
                  ≈
                </span>
                {fmt(t.protein, 1)}
                <span className="ml-1 text-[13px] font-semibold text-ink-3">
                  g
                </span>
              </dd>
            </div>
          </dl>

          <ul className="mt-4 space-y-2.5">
            {items.map((it) => {
              const d = dish(it.dishId);
              const isDifferent = it.status === "berbeda";
              const isEmpty = it.status === "kosong" || it.pct === 0;
              const isMatched = it.matched ?? (it.status === "sesuai");

              return (
                <li key={it.slot} className="result-item panel px-4 py-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-[15px]">{d.name}</span>
                        {/* Status kecocokan menu dengan konteks */}
                        {isDifferent ? (
                          <span className="inline-flex items-center gap-1 rounded bg-amber-500/10 text-amber-700 dark:text-amber-300 px-2 py-0.5 text-[11px] font-bold border border-amber-500/25">
                            <AlertTriangle className="h-3 w-3" /> Berbeda: Terlihat {it.detectedFood || "makanan lain"}
                          </span>
                        ) : isEmpty ? (
                          <span className="inline-flex items-center gap-1 rounded bg-sunken text-ink-3 px-2 py-0.5 text-[11px] font-semibold border border-line">
                            Sekat Bersih (Habis)
                          </span>
                        ) : isMatched ? (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 text-[11px] font-semibold border border-emerald-500/25">
                            <Check className="h-3 w-3" /> Sesuai Jadwal
                          </span>
                        ) : null}
                      </div>
                      <div className="num text-[12.5px] text-ink-3 mt-0.5">
                        Sekat {SLOT_LABEL[it.slot]}, standar porsi{" "}
                        {d.portion ? `${d.portion} (${d.gram} g)` : `${d.gram} g`}
                      </div>
                      {it.reason && (
                        <div className="text-[12px] text-ink-2 mt-1 bg-sunken/40 rounded px-2 py-1 border border-line/50">
                          <span className="font-semibold text-ink-3">Observasi AI:</span> {it.reason}
                        </div>
                      )}
                    </div>
                    <LevelBadge pct={it.pct} compact />
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    {editing ? (
                      <>
                        <label htmlFor={`sl-${it.slot}`} className="sr-only">
                          Koreksi persen sisa {d.name}
                        </label>
                        <input
                          id={`sl-${it.slot}`}
                          type="range"
                          min={0}
                          max={100}
                          step={5}
                          value={it.pct}
                          onChange={(e) => set(it.slot, Number(e.target.value))}
                          className="h-11 flex-1 cursor-pointer accent-[rgb(var(--brand))]"
                        />
                      </>
                    ) : (
                      <LevelBar pct={it.pct} className="flex-1" />
                    )}
                    <div className="num w-[92px] shrink-0 text-right">
                      <span
                        className={`text-[17px] font-extrabold ${{ low: "text-low", mid: "text-mid", high: "text-high" }[levelOf(it.pct)]}`}
                      >
                        {it.pct}%
                      </span>
                      <span className="ml-1.5 text-[13px] text-ink-3">
                        {fmt(gramLeft(it))} g
                      </span>
                    </div>
                  </div>
                  {it.pct > 0 && (
                    <div className="num text-[12px] text-ink-3">
                      Gizi hilang ≈ {fmt(kkalLost(it))} kkal,{" "}
                      {fmt(proteinLost(it), 1)} g protein
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
