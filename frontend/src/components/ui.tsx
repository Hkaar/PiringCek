"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronLeft,
  Minus,
  Moon,
  Sun,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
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
      aria-label="Tema gelap"
      aria-pressed={dark ?? false}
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
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-semibold ${LV_CLASS[lv]}`}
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
  back,
  headingRef,
  children,
}: {
  title: string;
  desc?: React.ReactNode;
  back?: { href: string; label: string };
  headingRef?: React.Ref<HTMLHeadingElement>;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {back && (
          <Link
            href={back.href}
            className="mb-2 inline-flex min-h-[44px] items-center gap-1 text-[14px] font-semibold text-ink-2 hover:text-ink"
          >
            <ChevronLeft className="h-4 w-4" />
            {back.label}
          </Link>
        )}
        <h1
          ref={headingRef}
          tabIndex={headingRef ? -1 : undefined}
          className={`text-[26px] font-extrabold leading-tight text-ink md:text-[30px] ${headingRef ? "focus:outline-none" : ""}`}
        >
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

export function SegmentedControl<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex gap-1 rounded-md border border-line bg-panel p-1"
    >
      {options.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={String(o.id)}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.id)}
            className={`min-h-[44px] rounded-[9px] px-4 text-[14px] font-semibold ${
              active
                ? "bg-brand text-brand-ink"
                : "text-ink-2 hover:bg-sunken hover:text-ink"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  icon: Icon,
  tone = "brand",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  icon?: LucideIcon;
  tone?: "brand" | "warn";
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      returnTo.current = document.activeElement as HTMLElement | null;
      d.showModal();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={() => {
        returnTo.current?.focus();
        // closed natively (e.g. second Escape): keep the parent's state in sync
        if (open) onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-auto w-[min(100%-2rem,32rem)] rounded-lg border border-line bg-panel p-0 text-ink shadow-float backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center gap-3 px-6 pt-5">
        {Icon && (
          <span
            className={`icon-chip ${tone === "warn" ? "bg-mid-soft text-mid" : ""}`}
          >
            <Icon className="h-5 w-5" />
          </span>
        )}
        <h2 id={titleId} className="flex-1 text-[18px] font-extrabold">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="btn btn-ghost h-11 w-11 px-0"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="px-6 pb-6 pt-4">{children}</div>
    </dialog>
  );
}

const DELTA_TONE = {
  good: "bg-low-soft text-low",
  bad: "bg-high-soft text-high",
  flat: "bg-sunken text-ink-2",
};
const DELTA_ICON = {
  up: ArrowUpRight,
  down: ArrowDownRight,
  flat: Minus,
};

export function StatCard({
  icon: Icon,
  label,
  value,
  unit,
  delta,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  unit: string;
  delta: {
    text: string;
    tone: "good" | "bad" | "flat";
    dir: "up" | "down" | "flat";
  };
}) {
  const DeltaIcon = DELTA_ICON[delta.dir];
  return (
    <div className="panel p-5">
      <dt className="flex items-start justify-between gap-3 text-[13px] font-semibold text-ink-2">
        <span>{label}</span>
        <span className="icon-chip">
          <Icon className="h-5 w-5" />
        </span>
      </dt>
      <dd className="mt-3 flex items-baseline gap-1.5">
        <span className="num text-[30px] font-extrabold tracking-[-0.03em] md:text-[34px]">
          {value}
        </span>
        <span className="text-[14px] text-ink-3">{unit}</span>
      </dd>
      <dd className="mt-3">
        <span className={`badge ${DELTA_TONE[delta.tone]}`}>
          <DeltaIcon className="h-3.5 w-3.5" />
          {delta.text}
        </span>
      </dd>
    </div>
  );
}
