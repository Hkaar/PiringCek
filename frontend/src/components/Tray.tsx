"use client";

import { useId, useMemo } from "react";
import {
  dish,
  levelOf,
  SLOT_LABEL,
  type ScanItem,
  type Slot,
} from "@/lib/data";

export const WELLS: Record<
  Slot,
  { x: number; y: number; w: number; h: number }
> = {
  sayur: { x: 22, y: 22, w: 118, h: 88 },
  nabati: { x: 152, y: 22, w: 116, h: 88 },
  buah: { x: 280, y: 22, w: 118, h: 88 },
  pokok: { x: 22, y: 122, w: 218, h: 136 },
  hewani: { x: 252, y: 122, w: 146, h: 136 },
};

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

type Piece = { x: number; y: number; r: number; rot: number; v: number };

function scatter(
  slot: Slot,
  count: number,
  seed: number,
  rMin: number,
  rMax: number,
  fromCorner = false,
): Piece[] {
  const w = WELLS[slot];
  const r = rng(seed);
  const pts: Piece[] = [];
  for (let i = 0; i < count; i++) {
    const rad = rMin + r() * (rMax - rMin);
    pts.push({
      x: w.x + rad + 4 + r() * (w.w - 2 * rad - 8),
      y: w.y + rad + 4 + r() * (w.h - 2 * rad - 8),
      r: rad,
      rot: r() * 180,
      v: r(),
    });
  }
  if (fromCorner) {
    // tumpukan yang tersisa biasanya mengumpul di satu sisi sekat
    pts.sort((a, b) => a.x + a.y * 0.6 - (b.x + b.y * 0.6));
  }
  return pts;
}

function Food({ item, seed }: { item: ScanItem; seed: number }) {
  const d = dish(item.dishId);
  const w = WELLS[item.slot];
  const pct = item.pct / 100;
  const pieces = useMemo(() => {
    switch (item.slot) {
      case "pokok":
        return scatter("pokok", 34, seed + 1, 11, 21, true);
      case "hewani":
        return scatter("hewani", 5, seed + 2, 16, 24, true);
      case "nabati":
        return scatter("nabati", 9, seed + 3, 8, 11, true);
      case "sayur":
        return scatter("sayur", 16, seed + 4, 5, 9);
      default:
        return [];
    }
  }, [item.slot, seed]);

  const n = Math.round(pieces.length * pct);

  if (item.slot === "pokok") {
    // gundukan nasi: luas sebanding dengan persen sisa, diisi butir-butir
    if (item.pct <= 0) return null;
    const r = rng(seed + 101);
    const k = Math.sqrt(pct);
    const rx = Math.max(10, (w.w / 2 - 8) * Math.min(1, k * 1.08));
    const ry = Math.max(8, (w.h / 2 - 8) * Math.min(1, k * 1.08));
    const cx = w.x + 8 + rx + (w.w - 16 - 2 * rx) * 0.25;
    const cy = w.y + 8 + ry + (w.h - 16 - 2 * ry) * 0.6;
    const yellow = d.id === "nasi-kuning";
    const base = yellow ? "#efcf62" : "#f3f1e6";
    const grain = yellow ? "#f8e08a" : "#fffdf6";
    const edge = yellow ? "#c9a43c" : "#d9d5c4";
    const lumps = Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * Math.PI * 2 + r() * 0.5;
      return {
        x: cx + Math.cos(a) * rx * 0.72,
        y: cy + Math.sin(a) * ry * 0.72,
        rx: rx * (0.32 + r() * 0.12),
        ry: ry * (0.32 + r() * 0.12),
      };
    });
    const grains = Array.from({ length: Math.round(40 + 160 * pct) }, () => {
      const a = r() * Math.PI * 2;
      const d2 = Math.sqrt(r()) * 0.92;
      return {
        x: cx + Math.cos(a) * rx * d2,
        y: cy + Math.sin(a) * ry * d2,
        rot: r() * 180,
      };
    });
    return (
      <g>
        <ellipse
          cx={cx + 2}
          cy={cy + 4}
          rx={rx}
          ry={ry}
          fill="#000"
          opacity={0.1}
        />
        <ellipse
          cx={cx}
          cy={cy}
          rx={rx}
          ry={ry}
          fill={base}
          stroke={edge}
          strokeWidth={1}
        />
        {lumps.map((l, i) => (
          <ellipse key={i} cx={l.x} cy={l.y} rx={l.rx} ry={l.ry} fill={base} />
        ))}
        {grains.map((g, i) => (
          <ellipse
            key={i}
            cx={g.x}
            cy={g.y}
            rx={2.6}
            ry={1.25}
            transform={`rotate(${g.rot} ${g.x} ${g.y})`}
            fill={grain}
            stroke={edge}
            strokeOpacity={0.55}
            strokeWidth={0.5}
          />
        ))}
        <ellipse
          cx={cx - rx * 0.25}
          cy={cy - ry * 0.35}
          rx={rx * 0.35}
          ry={ry * 0.18}
          fill="#fff"
          opacity={0.35}
        />
      </g>
    );
  }

  if (item.slot === "hewani") {
    const colors =
      d.id === "ayam-goreng"
        ? ["#b8702a", "#d08d3e"]
        : d.id === "tongkol-balado"
          ? ["#a33f25", "#c9572f"]
          : ["#f7f4ea", "#f1c232"];
    return (
      <g>
        {pieces.slice(0, Math.max(n, item.pct > 4 ? 1 : 0)).map((p, i) =>
          d.id === "telur-rebus" ? (
            <g key={i}>
              <ellipse
                cx={p.x}
                cy={p.y}
                rx={p.r * 0.95}
                ry={p.r * 0.75}
                fill="#f7f4ea"
                stroke="#ddd7c4"
              />
              <circle cx={p.x} cy={p.y} r={p.r * 0.42} fill="#f1b72f" />
            </g>
          ) : (
            <g key={i} transform={`rotate(${p.rot} ${p.x} ${p.y})`}>
              <path
                d={`M${p.x - p.r} ${p.y} q${p.r * 0.4} ${-p.r * 0.9} ${p.r * 1.1} ${-p.r * 0.7} q${p.r * 0.9} ${p.r * 0.1} ${p.r * 0.9} ${p.r * 0.8} q${-p.r * 0.2} ${p.r * 0.7} ${-p.r * 1.1} ${p.r * 0.6} q${-p.r * 0.8} ${-p.r * 0.1} ${-p.r * 0.9} ${-p.r * 0.7}z`}
                fill={colors[0]}
              />
              <path
                d={`M${p.x - p.r * 0.5} ${p.y - p.r * 0.1} q${p.r * 0.3} ${-p.r * 0.5} ${p.r * 0.8} ${-p.r * 0.35}`}
                stroke={colors[1]}
                strokeWidth={3}
                fill="none"
                strokeLinecap="round"
              />
            </g>
          ),
        )}
      </g>
    );
  }

  if (item.slot === "nabati") {
    const c =
      d.id === "tahu-bacem" ? ["#7b4a22", "#9a6233"] : ["#c79a52", "#e0bd78"];
    return (
      <g>
        {pieces.slice(0, n).map((p, i) => (
          <g key={i} transform={`rotate(${p.rot / 4} ${p.x} ${p.y})`}>
            <rect
              x={p.x - p.r}
              y={p.y - p.r}
              width={p.r * 2}
              height={p.r * 1.7}
              rx={2.5}
              fill={c[0]}
            />
            <rect
              x={p.x - p.r + 2}
              y={p.y - p.r + 2}
              width={p.r * 2 - 4}
              height={p.r * 0.6}
              rx={1.5}
              fill={c[1]}
            />
          </g>
        ))}
      </g>
    );
  }

  if (item.slot === "sayur") {
    const leaf =
      d.id === "sayur-sop"
        ? ["#e47b2a", "#8cbf5a", "#efe7c8"]
        : ["#3f8a3a", "#5aa648", "#2f6e2e"];
    return (
      <g>
        {item.pct > 2 && (
          <rect
            x={w.x + 6}
            y={w.y + w.h - 6 - (w.h - 12) * Math.min(1, pct * 1.05)}
            width={w.w - 12}
            height={(w.h - 12) * Math.min(1, pct * 1.05)}
            rx={10}
            fill={d.id === "sayur-sop" ? "#e9d9a6" : "#c9d9a0"}
            opacity={0.75}
          />
        )}
        {pieces.slice(0, n).map((p, i) => (
          <g key={i}>
            {i % 3 === 0 ? (
              <circle
                cx={p.x}
                cy={p.y}
                r={p.r * 0.8}
                fill={leaf[0]}
                stroke="#00000018"
              />
            ) : (
              <ellipse
                cx={p.x}
                cy={p.y}
                rx={p.r * 1.25}
                ry={p.r * 0.6}
                transform={`rotate(${p.rot} ${p.x} ${p.y})`}
                fill={i % 3 === 1 ? leaf[1] : leaf[2]}
              />
            )}
          </g>
        ))}
      </g>
    );
  }

  // buah: buah utuh yang tersisa dipotong sesuai persentase
  const cx = w.x + w.w / 2;
  const cy = w.y + w.h / 2;
  const clipW = w.w * pct;
  return (
    <g>
      <clipPath id={`fruit-${seed}`}>
        <rect x={w.x} y={w.y} width={clipW} height={w.h} />
      </clipPath>
      <g clipPath={`url(#fruit-${seed})`}>
        {d.id === "pisang" && (
          <path
            d={`M${cx - 44} ${cy - 8} q44 46 88 0 q-6 22 -44 24 q-38 -2 -44 -24z`}
            fill="#f2cf3e"
            stroke="#c7a12a"
            strokeWidth={1.5}
          />
        )}
        {d.id === "semangka" && (
          <g>
            <path
              d={`M${cx - 42} ${cy - 22} L${cx + 42} ${cy - 22} L${cx} ${cy + 30}z`}
              fill="#e2483d"
            />
            <path
              d={`M${cx - 46} ${cy - 26} L${cx + 46} ${cy - 26} L${cx + 42} ${cy - 20} L${cx - 42} ${cy - 20}z`}
              fill="#3d8a45"
            />
          </g>
        )}
        {d.id === "jeruk" && (
          <circle
            cx={cx}
            cy={cy}
            r={28}
            fill="#f0952b"
            stroke="#c9741a"
            strokeWidth={1.5}
          />
        )}
      </g>
    </g>
  );
}

export function Tray({
  items,
  overlay = false,
  labels = true,
  photo,
  beam = false,
  seed = 7,
  className = "",
  title,
}: {
  items: ScanItem[];
  overlay?: boolean;
  labels?: boolean;
  photo?: string;
  beam?: boolean;
  seed?: number;
  className?: string;
  title?: string;
}) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 420 280"
      className={className}
      {...(title === ""
        ? { "aria-hidden": true }
        : {
            role: "img",
            "aria-label":
              title ??
              `Ompreng: ${items.map((it) => `${dish(it.dishId).name} tersisa ${it.pct} persen`).join(", ")}`,
          })}
    >
      <defs>
        <linearGradient id={`steel-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--steel-hi)" />
          <stop offset="0.45" stopColor="var(--steel)" />
          <stop offset="1" stopColor="var(--steel-lo)" />
        </linearGradient>
        <linearGradient id={`well-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--steel-lo)" />
          <stop offset="0.25" stopColor="var(--steel-well)" />
          <stop offset="1" stopColor="var(--steel-hi)" />
        </linearGradient>
        <linearGradient id={`beam-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="rgb(var(--brand))" stopOpacity="0" />
          <stop
            offset="0.85"
            stopColor="rgb(var(--brand))"
            stopOpacity="0.28"
          />
          <stop offset="1" stopColor="rgb(var(--brand))" stopOpacity="0.9" />
        </linearGradient>
        <clipPath id={`clip-${uid}`}>
          <rect x="4" y="4" width="412" height="272" rx="30" />
        </clipPath>
      </defs>

      {photo ? (
        <g clipPath={`url(#clip-${uid})`}>
          <rect x="4" y="4" width="412" height="272" fill="#141a16" />
          <image
            href={photo}
            x="4"
            y="4"
            width="412"
            height="272"
            preserveAspectRatio="xMidYMid meet"
          />
        </g>
      ) : (
        <>
          <rect
            x="8"
            y="10"
            width="412"
            height="272"
            rx="30"
            fill="#000"
            opacity="0.12"
          />
          <rect
            x="4"
            y="4"
            width="412"
            height="272"
            rx="30"
            fill={`url(#steel-${uid})`}
            stroke="var(--steel-edge)"
            strokeWidth="1.5"
          />
          <rect
            x="10"
            y="10"
            width="400"
            height="260"
            rx="25"
            fill="none"
            stroke="#fff"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          {Object.entries(WELLS).map(([k, w]) => (
            <g key={k}>
              <rect
                x={w.x}
                y={w.y}
                width={w.w}
                height={w.h}
                rx="16"
                fill={`url(#well-${uid})`}
              />
              <rect
                x={w.x + 0.5}
                y={w.y + 0.5}
                width={w.w - 1}
                height={w.h - 1}
                rx="15.5"
                fill="none"
                stroke="var(--steel-edge)"
                strokeOpacity="0.55"
              />
            </g>
          ))}
          {items.map((it, i) => (
            <Food key={it.dishId} item={it} seed={seed * 31 + i * 7} />
          ))}
          <path
            d="M40 14 H200"
            stroke="#fff"
            strokeOpacity="0.6"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      )}

      {overlay &&
        items.map((it) => {
          // B1: Gunakan kotak sekat dinamis jika dideteksi oleh AI Vision, atau jatuh ke koordinat baku
          const w = it.box
            ? {
                x: Math.round((it.box.xmin / 1000) * 412 + 4),
                y: Math.round((it.box.ymin / 1000) * 272 + 4),
                w: Math.max(48, Math.round(((it.box.xmax - it.box.xmin) / 1000) * 412)),
                h: Math.max(44, Math.round(((it.box.ymax - it.box.ymin) / 1000) * 272)),
              }
            : WELLS[it.slot];
          const lv = levelOf(it.pct);
          const text = `${it.pct}%`;
          const lw = labels ? 16 + text.length * 9.4 : 0;
          return (
            <g key={it.slot} className="tray-overlay" data-slot={it.slot}>
              <rect
                x={w.x}
                y={w.y}
                width={w.w}
                height={w.h}
                rx="16"
                style={{
                  fill: `rgb(var(--${lv}) / ${lv === "high" ? 0.2 : lv === "mid" ? 0.1 : 0.06})`,
                  stroke: `rgb(var(--${lv}))`,
                }}
                strokeWidth="3"
                strokeDasharray={
                  lv === "high" ? "none" : lv === "mid" ? "10 5" : "3 5"
                }
              />
              {labels && (
                <g className="tray-label">
                  <rect
                    x={w.x + 8}
                    y={w.y + 8}
                    width={lw}
                    height="24"
                    rx="12"
                    style={{ fill: `rgb(var(--${lv}))` }}
                  />
                  <text
                    x={w.x + 8 + lw / 2}
                    y={w.y + 25}
                    textAnchor="middle"
                    fontSize="15"
                    fontWeight="750"
                    style={{
                      fill: `var(--on-${lv})`,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    <tspan data-pct={it.pct}>{text}</tspan>
                  </text>
                  <text
                    x={w.x + 10}
                    y={w.y + w.h - 10}
                    fontSize="12"
                    fontWeight="650"
                    style={{
                      fill: "rgb(24 34 28)",
                      paintOrder: "stroke",
                      stroke: "rgba(255,255,255,0.85)",
                      strokeWidth: 3.5,
                    }}
                  >
                    {SLOT_LABEL[it.slot]}
                  </text>
                </g>
              )}
            </g>
          );
        })}

      {beam && (
        <g clipPath={`url(#clip-${uid})`}>
          <g className="tray-beam" style={{ opacity: 0 }}>
            <rect
              x="-90"
              y="0"
              width="90"
              height="280"
              fill={`url(#beam-${uid})`}
            />
            <rect
              x="-3"
              y="0"
              width="3"
              height="280"
              fill="rgb(var(--brand))"
            />
          </g>
        </g>
      )}
    </svg>
  );
}
