"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { LEVEL_LABEL, levelOf, type Confidence } from "@/lib/data";

export function Logo({ className = "" }: { className?: string }) {
  // tanda: ompreng bersekat dilihat dari atas, satu sekat ditandai
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 32 24" className="h-6 w-8" aria-hidden>
        <rect
          x="1"
          y="1"
          width="30"
          height="22"
          rx="6"
          fill="rgb(var(--brand))"
        />
        <rect
          x="4"
          y="4"
          width="7"
          height="6"
          rx="2"
          fill="rgb(var(--brand-ink))"
          opacity="0.9"
        />
        <rect
          x="12.5"
          y="4"
          width="7"
          height="6"
          rx="2"
          fill="rgb(var(--brand-ink))"
          opacity="0.9"
        />
        <rect
          x="21"
          y="4"
          width="7"
          height="6"
          rx="2"
          fill="rgb(var(--accent))"
        />
        <rect
          x="4"
          y="11.5"
          width="13"
          height="8.5"
          rx="2"
          fill="rgb(var(--brand-ink))"
          opacity="0.9"
        />
        <rect
          x="18.5"
          y="11.5"
          width="9.5"
          height="8.5"
          rx="2"
          fill="rgb(var(--brand-ink))"
          opacity="0.9"
        />
      </svg>
      <span className="text-[19px] font-extrabold tracking-[-0.03em] text-ink">
        Piring<span className="text-brand">Cek</span>
      </span>
    </span>
  );
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [dark, setDark] = useState<boolean | null>(null);
  useEffect(
    () => setDark(document.documentElement.classList.contains("dark")),
    [],
  );
  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("piringcek:theme", next ? "dark" : "light");
    } catch {}
    setDark(next);
  };
  return (
    <button
      type="button"
      onClick={toggle}
      className={`btn btn-ghost h-11 w-11 px-0 ${className}`}
      aria-label={dark ? "Pakai tema terang" : "Pakai tema gelap"}
      title={dark ? "Tema terang" : "Tema gelap"}
    >
      {dark ? (
        <Sun className="h-5 w-5" aria-hidden />
      ) : (
        <Moon className="h-5 w-5" aria-hidden />
      )}
    </button>
  );
}

const LV_CLASS = {
  low: "bg-low-soft text-low",
  mid: "bg-mid-soft text-mid",
  high: "bg-high-soft text-high",
};

/** Indikator tingkat sisa: warna selalu didampingi teks dan bentuk */
export function LevelBadge({
  pct,
  compact = false,
}: {
  pct: number;
  compact?: boolean;
}) {
  const lv = levelOf(pct);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12.5px] font-semibold ${LV_CLASS[lv]}`}
    >
      <LevelGlyph pct={pct} />
      {compact ? LEVEL_LABEL[lv].replace("Sisa ", "") : LEVEL_LABEL[lv]}
    </span>
  );
}

export function LevelGlyph({ pct }: { pct: number }) {
  const lv = levelOf(pct);
  // bentuk berbeda per tingkat: aman untuk buta warna
  return (
    <svg viewBox="0 0 10 10" className="h-2.5 w-2.5 shrink-0" aria-hidden>
      {lv === "low" && <circle cx="5" cy="5" r="4" fill="currentColor" />}
      {lv === "mid" && (
        <rect
          x="1"
          y="1"
          width="8"
          height="8"
          rx="1"
          fill="currentColor"
          transform="rotate(45 5 5) scale(.85) translate(.9 .9)"
        />
      )}
      {lv === "high" && <path d="M5 .8 9.4 9H.6z" fill="currentColor" />}
    </svg>
  );
}

export function LevelBar({
  pct,
  className = "",
}: {
  pct: number;
  className?: string;
}) {
  const lv = levelOf(pct);
  const fill = { low: "bg-low", mid: "bg-mid", high: "bg-high" }[lv];
  return (
    <div
      className={`relative h-2 w-full overflow-hidden rounded-full bg-sunken ${className}`}
      aria-hidden
    >
      <div
        className={`absolute inset-y-0 left-0 rounded-full ${fill} transition-[width] duration-500 ease-out`}
        style={{ width: `${Math.max(2, pct)}%` }}
      />
      <div className="absolute inset-y-0 left-[20%] w-px bg-panel/80" />
      <div className="absolute inset-y-0 left-[50%] w-px bg-panel/80" />
    </div>
  );
}

export function ConfidenceBadge({ value }: { value: Confidence }) {
  const bars = value === "Tinggi" ? 3 : value === "Sedang" ? 2 : 1;
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1 text-[13px] font-semibold text-ink-2">
      <span className="flex items-end gap-[2px]" aria-hidden>
        {[1, 2, 3].map((b) => (
          <span
            key={b}
            className={`w-[3px] rounded-sm ${b <= bars ? "bg-info" : "bg-line"}`}
            style={{ height: 4 + b * 3 }}
          />
        ))}
      </span>
      Keyakinan AI: {value}
    </span>
  );
}

export function PageHead({
  title,
  desc,
  children,
}: {
  title: string;
  desc?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[26px] font-extrabold leading-tight text-ink md:text-[30px]">
          {title}
        </h1>
        {desc && (
          <p className="mt-1.5 max-w-[62ch] text-[15px] text-ink-2">{desc}</p>
        )}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}
