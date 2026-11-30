"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { RotateCcw } from "lucide-react";
import { SCHOOLS, TODAY, dish, fmtDate, menuFor, school } from "@/lib/data";
import { useStore } from "@/lib/store";
import { Logo } from "@/components/ui";

gsap.registerPlugin(useGSAP);

const SCALE = [
  { v: 1, label: "Tidak suka sekali", color: "#c4452d" },
  { v: 2, label: "Kurang suka", color: "#e07a32" },
  { v: 3, label: "Biasa saja", color: "#d6a21f" },
  { v: 4, label: "Suka", color: "#5aa95e" },
  { v: 5, label: "Suka sekali", color: "#1f7a4d" },
];

function Face({ v, size = 52 }: { v: number; size?: number }) {
  const c = SCALE[v - 1].color;
  const mouth = [
    "M15 34 q9 -9 18 0", // 1
    "M16 33 q8 -4 16 0", // 2
    "M16 32 h16", // 3
    "M16 30 q8 6 16 0", // 4
    "M14 28 q10 12 20 0 z", // 5
  ][v - 1];
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden>
      <circle
        cx="24"
        cy="24"
        r="22"
        fill={c}
        strokeWidth={1.5}
        style={{ stroke: "rgb(var(--ink))", strokeOpacity: 0.55 }}
      />
      <circle cx="24" cy="24" r="22" fill="url(#shine)" />
      {v === 1 ? (
        <g>
          <path
            d="M12 17 l6 -2 M36 17 l-6 -2"
            stroke="#fff"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="17" cy="21" r="2.6" fill="#fff" />
          <circle cx="31" cy="21" r="2.6" fill="#fff" />
        </g>
      ) : v === 5 ? (
        <g stroke="#fff" strokeWidth="2.8" strokeLinecap="round" fill="none">
          <path d="M13 20 q3 -4 6 0 M29 20 q3 -4 6 0" />
        </g>
      ) : (
        <g fill="#fff">
          <circle cx="17" cy="20" r="2.8" />
          <circle cx="31" cy="20" r="2.8" />
        </g>
      )}
      <path
        d={mouth}
        stroke="#fff"
        strokeWidth="2.8"
        strokeLinecap="round"
        fill={v === 5 ? "#fff" : "none"}
      />
    </svg>
  );
}

export default function Page() {
  return (
    <Suspense>
      <DayaTerimaFlow />
    </Suspense>
  );
}

function DayaTerimaFlow() {
  const sp = useSearchParams();
  const sch = SCHOOLS.some((s) => s.id === sp.get("sekolah"))
    ? sp.get("sekolah")!
    : SCHOOLS[0].id;
  const { addAcceptance } = useStore();
  const menu = menuFor(TODAY);
  const [ans, setAns] = useState<Record<string, number>>({});
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const count = Object.keys(ans).length;
  const doneHeadingRef = useRef<HTMLHeadingElement>(null);
  const wasDone = useRef(false);

  useEffect(() => {
    if (done) {
      doneHeadingRef.current?.focus();
    } else if (wasDone.current) {
      root.current
        ?.querySelector<HTMLInputElement>('fieldset input[type="radio"]')
        ?.focus();
    }
    wasDone.current = done;
  }, [done]);

  const { contextSafe } = useGSAP({ scope: root });
  const pop = contextSafe((el: HTMLElement) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      el,
      { scale: 0.82 },
      { scale: 1, duration: 0.5, ease: "back.out(3)" },
    );
  });

  const submit = async () => {
    setSending(true);
    setSendError(null);
    try {
      await addAcceptance(
        menu.map((id) => ({
          date: TODAY,
          schoolId: sch,
          dishId: id,
          avg: ans[id],
          n: 1,
        })),
      );
      setDone(true);
    } catch (e) {
      setSendError(
        e instanceof Error ? e.message : "Jawaban belum terkirim. Coba lagi.",
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      ref={root}
      className="min-h-dvh bg-[radial-gradient(ellipse_at_top,rgb(var(--accent)/0.16),transparent_60%)]"
    >
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <radialGradient id="shine" cx="0.35" cy="0.3" r="0.7">
            <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>
      <div className="mx-auto max-w-[560px] px-4 pb-36 pt-6">
        <header className="flex items-center justify-between">
          <Logo />
          <span className="text-[13px] font-semibold text-ink-2">
            {school(sch).name}
          </span>
        </header>

        {done ? (
          <main className="grid min-h-[70dvh] place-items-center text-center">
            <div>
              <div className="mx-auto flex w-fit gap-1">
                <Face v={5} size={88} />
              </div>
              <h1
                ref={doneHeadingRef}
                tabIndex={-1}
                className="mt-6 text-[32px] font-extrabold leading-tight focus:outline-none"
              >
                Terima kasih!
              </h1>
              <p className="mx-auto mt-2 max-w-[28ch] text-[18px] text-ink-2">
                Jawabanmu membantu kami menilai menu.
              </p>
              <button
                className="btn btn-outline mt-8 h-14 px-6 text-[16px]"
                onClick={() => {
                  setAns({});
                  setDone(false);
                  window.scrollTo({ top: 0 });
                }}
              >
                <RotateCcw className="h-5 w-5" aria-hidden /> Isi untuk teman
                berikutnya
              </button>
            </div>
          </main>
        ) : (
          <main>
            <h1 className="mt-8 text-[30px] font-extrabold leading-[1.1] md:text-[36px]">
              Gimana makan siangmu hari ini?
            </h1>
            <p className="mt-2 text-[17px] text-ink-2">
              Pilih satu wajah untuk tiap makanan. Tidak ada jawaban yang salah.
            </p>
            <p className="mt-3 text-[12px] text-ink-2">
              Formulir demo: jawabanmu hanya tersimpan di perangkat ini.
            </p>
            <p className="num mt-1 text-[14px] text-ink-2">
              {fmtDate(TODAY, {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </p>

            <ol className="mt-7 space-y-4">
              {menu.map((id) => {
                const d = dish(id);
                const sel = ans[id];
                return (
                  <li
                    key={id}
                    className="rounded-xl border border-line bg-panel p-4 shadow-lift"
                  >
                    <fieldset>
                      <legend className="w-full text-[19px] font-bold">
                        {d.name}
                      </legend>
                      <p
                        className={`mt-0.5 text-[14px] font-semibold ${sel ? "text-ink-2" : "text-ink-3"}`}
                      >
                        {sel ? SCALE[sel - 1].label : "Belum dipilih"}
                      </p>
                      <div className="mt-3 grid grid-cols-5 gap-1.5">
                        {SCALE.map((s) => {
                          const on = sel === s.v;
                          return (
                            <label key={s.v} className="cursor-pointer">
                              <input
                                type="radio"
                                name={id}
                                value={s.v}
                                checked={on}
                                onChange={(e) => {
                                  setAns((a) => ({ ...a, [id]: s.v }));
                                  pop(
                                    e.currentTarget
                                      .nextElementSibling as HTMLElement,
                                  );
                                }}
                                className="peer sr-only"
                              />
                              <span
                                className={`flex min-h-[72px] flex-col items-center justify-start gap-1 rounded-lg border-2 px-0.5 pb-2 pt-2 transition-[border-color,background-color] duration-200 peer-focus-visible:outline peer-focus-visible:outline-[2.5px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-info ${
                                  on
                                    ? "border-ink bg-sunken"
                                    : "border-transparent hover:bg-sunken"
                                }`}
                              >
                                <span
                                  className={`transition-[opacity,filter] duration-200 ${
                                    !on && sel ? "opacity-45 grayscale-[0.6]" : ""
                                  }`}
                                >
                                  <Face v={s.v} />
                                </span>
                                <span className="text-center text-[13px] font-semibold leading-tight text-ink-2">
                                  {s.label}
                                </span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                  </li>
                );
              })}
            </ol>

            <div className="fixed inset-x-0 bottom-0 border-t border-line bg-panel/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
              <div className="mx-auto flex max-w-[560px] items-center gap-3">
                <div className="flex-1">
                  <div
                    id="sisa-hint"
                    className="num text-[14px] font-semibold text-ink-2"
                    aria-live="polite"
                  >
                    {count} dari {menu.length} sudah dipilih
                    <div className="mt-1.5 h-1.5 rounded-full bg-sunken">
                      <div
                        className="h-full rounded-full bg-accent transition-[width] duration-300"
                        style={{ width: `${(count / menu.length) * 100}%` }}
                      />
                    </div>
                  </div>
                  {sendError && (
                    <p
                      role="alert"
                      className="mt-1.5 text-[13px] font-semibold text-high"
                    >
                      {sendError}
                    </p>
                  )}
                </div>
                <button
                  disabled={count < menu.length || sending}
                  onClick={submit}
                  aria-describedby="sisa-hint"
                  className="btn btn-accent h-14 px-7 text-[17px]"
                >
                  {sending ? "Mengirim…" : "Kirim"}
                </button>
              </div>
            </div>

            <p className="mt-6 text-center">
              <Link
                href="/dasbor/"
                className="inline-flex min-h-[44px] items-center text-[13px] text-ink-2 underline"
              >
                Kembali ke dasbor petugas
              </Link>
            </p>
          </main>
        )}
      </div>
    </div>
  );
}
