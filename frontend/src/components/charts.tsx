"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { fmt, levelOf } from "@/lib/data";
import { LevelGlyph } from "./ui";

gsap.registerPlugin(useGSAP);

export function SlotBars({
  rows,
}: {
  rows: { label: string; sub?: string; pct: number }[];
}) {
  const ref = useRef<HTMLUListElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".bar-fill", {
          scaleX: 0,
          transformOrigin: "left",
          duration: 0.9,
          ease: "expo.out",
          stagger: 0.06,
        });
      });
    },
    { scope: ref, dependencies: [rows.map((r) => r.pct).join()] },
  );
  const fill = { low: "bg-low", mid: "bg-mid", high: "bg-high" };
  const txt = { low: "text-low", mid: "text-mid", high: "text-high" };
  return (
    <ul ref={ref} className="space-y-3.5">
      {rows.map((r) => {
        const lv = levelOf(r.pct);
        return (
          <li
            key={r.label}
            className="grid grid-cols-[1fr_3.6rem] items-center gap-x-3 gap-y-1.5 sm:grid-cols-[minmax(0,8.5rem)_1fr_3.6rem]"
          >
            <div className="min-w-0">
              <div className="truncate text-[14px] font-semibold text-ink">
                {r.label}
              </div>
              {r.sub && (
                <div className="truncate text-[13px] text-ink-3">{r.sub}</div>
              )}
            </div>
            <div className="relative order-3 col-span-2 h-6 rounded-sm bg-sunken sm:order-none sm:col-span-1 sm:h-7">
              <div
                className={`bar-fill absolute inset-y-0 left-0 rounded-sm ${fill[lv]}`}
                style={{ width: `${Math.max(1.5, r.pct)}%` }}
              />
              <div
                className="absolute inset-y-0 left-[20%] border-l border-dashed border-ink-3/40"
                aria-hidden
              />
              <div
                className="absolute inset-y-0 left-[50%] border-l border-dashed border-ink-3/40"
                aria-hidden
              />
            </div>
            <div
              className={`num flex items-center justify-end gap-1.5 text-[15px] font-bold ${txt[lv]}`}
            >
              <LevelGlyph pct={r.pct} />
              {fmt(r.pct)}%
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function TrendChart({
  points,
}: {
  points: { label: string; sub: string; pct: number }[];
}) {
  const ref = useRef<SVGSVGElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(560);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) =>
      setW(Math.max(300, Math.min(640, Math.round(e.contentRect.width)))),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = 220,
    L = 34,
    R = 14,
    T = 18,
    B = 42;
  const max = Math.max(
    60,
    Math.ceil(Math.max(...points.map((p) => p.pct)) / 10) * 10,
  );
  const x = (i: number) =>
    L + (i * (W - L - R)) / Math.max(1, points.length - 1);
  const y = (v: number) => T + (1 - v / max) * (H - T - B);
  const line = points
    .map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.pct).toFixed(1)}`)
    .join(" ");
  const area = `${line} L${x(points.length - 1)} ${H - B} L${x(0)} ${H - B}Z`;

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const path = ref.current?.querySelector<SVGPathElement>(".trend-line");
        if (!path) return;
        const len = path.getTotalLength();
        gsap.fromTo(
          path,
          { strokeDasharray: len, strokeDashoffset: len },
          {
            strokeDashoffset: 0,
            duration: 1.2,
            ease: "expo.out",
            clearProps: "strokeDasharray,strokeDashoffset",
          },
        );
        gsap.from(".trend-area", { opacity: 0, duration: 1, delay: 0.2 });
        gsap.from(".trend-dot", {
          scale: 0,
          transformOrigin: "center",
          stagger: 0.05,
          duration: 0.4,
          delay: 0.3,
          ease: "back.out(2)",
        });
      });
    },
    { scope: ref, dependencies: [points.map((p) => p.pct).join()] },
  );

  return (
    <div ref={box}>
      <svg
        ref={ref}
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        aria-hidden
      >
        <defs>
          <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgb(var(--brand))" stopOpacity="0.22" />
            <stop offset="1" stopColor="rgb(var(--brand))" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 20, 50]
          .filter((v) => v <= max)
          .map((v) => (
            <g key={v}>
              <line
                x1={L}
                x2={W - R}
                y1={y(v)}
                y2={y(v)}
                stroke="rgb(var(--line))"
                strokeDasharray={v ? "4 4" : undefined}
              />
              <text
                x={L - 8}
                y={y(v) + 4}
                textAnchor="end"
                fontSize="12"
                fill="rgb(var(--ink-3))"
                className="num"
              >
                {v}%
              </text>
            </g>
          ))}
        <path className="trend-area" d={area} fill="url(#trend-fill)" />
        <path
          className="trend-line"
          d={line}
          fill="none"
          stroke="rgb(var(--brand))"
          strokeWidth="2.75"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {points.map((p, i) => {
          const lv = levelOf(p.pct);
          const last = i === points.length - 1;
          return (
            <g key={i}>
              <circle
                className="trend-dot"
                cx={x(i)}
                cy={y(p.pct)}
                r={last ? 6 : 4.5}
                fill="rgb(var(--panel))"
                stroke={`rgb(var(--${lv}))`}
                strokeWidth="2.75"
              />
              <text
                x={x(i)}
                y={y(p.pct) - 12}
                textAnchor="middle"
                fontSize="12"
                fontWeight={last ? 800 : 600}
                fill="rgb(var(--ink))"
                className="num"
              >
                {fmt(p.pct, 0)}%
              </text>
              <text
                x={x(i)}
                y={H - B + 18}
                textAnchor="middle"
                fontSize="12"
                fontWeight={last ? 750 : 500}
                fill={last ? "rgb(var(--ink))" : "rgb(var(--ink-3))"}
              >
                {p.label}
              </text>
              <text
                x={x(i)}
                y={H - B + 33}
                textAnchor="middle"
                fontSize="12"
                fill="rgb(var(--ink-3))"
                className="num"
              >
                {p.sub}
              </text>
            </g>
          );
        })}
      </svg>
      <table className="sr-only">
        <caption>Rata-rata persen sisa per hari</caption>
        <thead>
          <tr>
            <th scope="col">Hari</th>
            <th scope="col">Sisa</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p, i) => (
            <tr key={i}>
              <th scope="row">
                {p.label} {p.sub}
              </th>
              <td>{fmt(p.pct, 1)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
