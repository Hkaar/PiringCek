"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import {
  AlertTriangle,
  Camera,
  Check,
  ChevronLeft,
  ImageUp,
  Pencil,
  RotateCcw,
  Sun,
  Video,
  X,
} from "lucide-react";
import type { AnalyzeResult } from "@/lib/api";
import { useStore } from "@/lib/store";
import {
  SCHOOLS,
  SLOT_LABEL,
  TODAY,
  dish,
  menuFor,
  school,
  type Confidence,
  type Scan,
  type ScanItem,
} from "@/lib/data";
import { Tray } from "@/components/Tray";
import { ResultView } from "@/components/ResultView";

gsap.registerPlugin(useGSAP);

type Step = "camera" | "analyzing" | "result" | "error";

export default function ScanPage() {
  return (
    <Suspense>
      <ScanFlow />
    </Suspense>
  );
}

function ScanFlow() {
  const params = useSearchParams();
  const router = useRouter();
  const { scans, addScan, analyze: runAnalysis, remote } = useStore();
  const [schoolId, setSchoolId] = useState(
    SCHOOLS.some((s) => s.id === params.get("sekolah"))
      ? params.get("sekolah")!
      : SCHOOLS[0].id,
  );
  const [step, setStep] = useState<Step>("camera");
  const [photo, setPhoto] = useState<string | undefined>();
  const [items, setItems] = useState<ScanItem[]>([]);
  const [confidence, setConfidence] = useState<Confidence>("Tinggi");
  const [editing, setEditing] = useState(false);
  const [corrected, setCorrected] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const pending = useRef<Promise<AnalyzeResult> | null>(null);
  const [cam, setCam] = useState<"off" | "on" | "denied">("off");
  const [seed, setSeed] = useState(7);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  const menu = menuFor(TODAY);
  const nth =
    scans.filter((s) => s.date === TODAY && s.schoolId === schoolId).length + 1;

  const stopCam = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCam((c) => (c === "on" ? "off" : c));
  }, []);
  useEffect(() => stopCam, [stopCam]);

  const startCam = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = s;
      setCam("on");
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setCam("denied");
    }
  };

  const analyze = (p?: string) => {
    setPhoto(p);
    setSeed(Math.floor(Math.random() * 1000));
    setEditing(false);
    setCorrected(false);
    setAnalysisError(null);
    // Hasil boleh datang lebih cepat atau lambat dari animasi pindai;
    // `finish` menunggu keduanya.
    pending.current = runAnalysis({
      photo: p,
      schoolId,
      date: TODAY,
      menu,
    });
    pending.current.catch(() => {});
    setStep("analyzing");
  };

  const finish = () =>
    pending.current?.then(
      (res) => {
        setItems(res.items);
        setConfidence(res.confidence);
        setStep("result");
      },
      (e) => {
        setAnalysisError(
          e instanceof Error ? e.message : "Analisis tidak dapat diselesaikan.",
        );
        setStep("error");
      },
    );

  const capture = () => {
    if (cam === "on" && videoRef.current) {
      const v = videoRef.current;
      const c = document.createElement("canvas");
      const w = 640;
      c.width = w;
      c.height = Math.round((w * 2) / 3);
      const ctx = c.getContext("2d")!;
      const vr = v.videoWidth / v.videoHeight;
      const cr = c.width / c.height;
      let sw = v.videoWidth,
        sh = v.videoHeight,
        sx = 0,
        sy = 0;
      if (vr > cr) {
        sw = sh * cr;
        sx = (v.videoWidth - sw) / 2;
      } else {
        sh = sw / cr;
        sy = (v.videoHeight - sh) / 2;
      }
      ctx.drawImage(v, sx, sy, sw, sh, 0, 0, c.width, c.height);
      const url = c.toDataURL("image/jpeg", 0.72);
      stopCam();
      analyze(url);
    } else {
      analyze(undefined);
    }
  };

  const onFile = (f?: File) => {
    if (!f) return;
    if (f.size > 10 * 1024 * 1024 || !f.type.startsWith("image/"))
      return setStep("error");
    const img = new Image();
    const url = URL.createObjectURL(f);
    img.onload = () => {
      if (img.width < 320 || img.height < 200) {
        URL.revokeObjectURL(url);
        return setStep("error");
      }
      const c = document.createElement("canvas");
      c.width = 640;
      c.height = 427;
      const ctx = c.getContext("2d")!;
      const ir = img.width / img.height,
        cr = c.width / c.height;
      let sw = img.width,
        sh = img.height,
        sx = 0,
        sy = 0;
      if (ir > cr) {
        sw = sh * cr;
        sx = (img.width - sw) / 2;
      } else {
        sh = sw / cr;
        sy = (img.height - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      stopCam();
      analyze(c.toDataURL("image/jpeg", 0.72));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setStep("error");
    };
    img.src = url;
  };

  // pemindaian: satu momen yang diarahkan
  useGSAP(
    () => {
      if (step !== "analyzing") return;
      const mm = gsap.matchMedia();
      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (ctx) => {
          const { motion } = ctx.conditions as { motion: boolean };
          const done = () => void finish();
          if (!motion) {
            gsap.delayedCall(1.2, done);
            return;
          }
          const tl = gsap.timeline({ onComplete: done });
          tl.set(".tray-beam", { opacity: 1 })
            .fromTo(
              ".tray-beam",
              { x: -10 },
              { x: 520, duration: 1.25, ease: "power1.inOut" },
            )
            .fromTo(
              ".tray-beam",
              { x: 520 },
              { x: -10, duration: 1.1, ease: "power1.inOut" },
            )
            .to(".tray-beam", { opacity: 0, duration: 0.2 });
          tl.fromTo(
            ".scan-msg",
            { opacity: 0.35 },
            { opacity: 1, duration: 0.6, repeat: 3, yoyo: true },
            0,
          );
        },
      );
    },
    { scope: stage, dependencies: [step] },
  );

  const save = async (again: boolean) => {
    const s: Scan = {
      id: `u${Date.now()}`,
      at: new Date().toISOString(),
      date: TODAY,
      schoolId,
      items,
      confidence,
      corrected,
      photo,
    };
    let saved: Scan;
    try {
      saved = await addScan(s);
    } catch (e) {
      setToast(e instanceof Error ? e.message : "Scan belum tersimpan.");
      setTimeout(() => setToast(null), 3200);
      return;
    }
    if (again) {
      setToast(
        `Ompreng ke-${nth} tersimpan. Siap untuk ompreng ke-${nth + 1}.`,
      );
      setStep("camera");
      setPhoto(undefined);
      setTimeout(() => setToast(null), 3200);
    } else {
      router.push(`/riwayat/detail/?id=${saved.id}`);
    }
  };

  const sName = school(schoolId).name;
  const actionBar = (
    <>
      <div className="panel flex flex-wrap items-center gap-2 p-2.5 shadow-float lg:shadow-none">
        <button
          onClick={() => save(true)}
          className="btn btn-primary h-12 flex-[2_1_220px] lg:flex-[1_1_100%] text-[15.5px]"
        >
          <Check className="h-5 w-5" aria-hidden /> Simpan & scan lagi
        </button>
        <button
          onClick={() => save(false)}
          className="btn btn-outline h-12 flex-1"
        >
          Simpan
        </button>
        <button
          onClick={() => setEditing((e) => !e)}
          aria-pressed={editing}
          className={`btn h-12 flex-1 ${editing ? "bg-info-soft text-info" : "btn-outline"}`}
        >
          <Pencil className="h-[18px] w-[18px]" aria-hidden />{" "}
          {editing ? "Selesai koreksi" : "Koreksi"}
        </button>
        <button
          onClick={() => {
            setStep("camera");
            setPhoto(undefined);
          }}
          className="btn btn-ghost h-12 flex-1 text-ink-2"
        >
          <RotateCcw className="h-[18px] w-[18px]" aria-hidden /> Ulangi foto
        </button>
      </div>
      {corrected && (
        <p className="mt-2 text-center text-[13px] text-ink-3">
          Angka sudah dikoreksi manual dan akan ditandai di riwayat.
        </p>
      )}
    </>
  );

  return (
    <div ref={stage}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link
            href="/dasbor/"
            className="mb-2 inline-flex min-h-[32px] items-center gap-1 text-[14px] font-semibold text-ink-2 hover:text-ink"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden /> Dasbor
          </Link>
          <h1 className="text-[26px] font-extrabold leading-tight md:text-[30px]">
            {step === "result" ? "Hasil analisis" : "Scan ompreng"}
          </h1>
          <p className="num mt-1 text-[15px] text-ink-2" aria-live="polite">
            Ompreng ke-{nth} dari <strong className="text-ink">{sName}</strong>
          </p>
        </div>
      </div>

      <p className="mb-5 rounded-md bg-brand-soft px-4 py-3 text-[13px] text-brand">
        {remote
          ? "Foto maksimal 10 MB."
          : "Mode demo: hasil adalah simulasi, bukan analisis AI atas foto yang Anda unggah. Foto maksimal 10 MB."}
      </p>
      {toast && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-28 z-50 mx-auto flex max-w-md items-center gap-3 rounded-lg bg-ink px-4 py-3 text-[14.5px] font-semibold text-bg shadow-float lg:bottom-8"
        >
          <Check
            className="h-5 w-5 shrink-0 text-[rgb(var(--brand-soft))]"
            aria-hidden
          />
          <span className="flex-1">{toast}</span>
          <button
            className="grid h-9 w-9 place-items-center rounded-md hover:bg-bg/10"
            onClick={() => setToast(null)}
            aria-label="Tutup pesan"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      )}

      {(step === "camera" || step === "analyzing" || step === "error") && (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
          <div className="order-2 lg:order-1">
            <div className="relative overflow-hidden rounded-xl bg-[#141a16] p-3 shadow-lift md:p-5">
              <div className="relative aspect-[3/2] overflow-hidden rounded-lg">
                {cam === "on" && step === "camera" ? (
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : step === "error" ? (
                  <div className="absolute inset-0 grid place-items-center bg-[#1d2420] p-6 text-center text-[#eaf0e9]">
                    <div>
                      <AlertTriangle
                        className="mx-auto h-9 w-9 text-[#f2a24a]"
                        aria-hidden
                      />
                      <p className="mt-3 text-[17px] font-bold">
                        {analysisError ? "Analisis gagal." : "Foto kurang jelas."}
                      </p>
                      <p className="mt-1 max-w-[36ch] text-[14.5px] text-[#b6c1b9]">
                        {analysisError ??
                          "Coba foto dari atas dengan cahaya lebih terang, dan pastikan seluruh ompreng masuk bingkai."}
                      </p>
                      <button
                        className="btn btn-accent mt-5"
                        onClick={() => {
                          setAnalysisError(null);
                          setStep("camera");
                        }}
                      >
                        <RotateCcw className="h-[18px] w-[18px]" aria-hidden />{" "}
                        Foto ulang
                      </button>
                    </div>
                  </div>
                ) : (
                  <Tray
                    items={
                      step === "analyzing"
                        ? items
                        : menu.map((id) => ({
                            dishId: id,
                            slot: dish(id).slot,
                            pct:
                              id === "sayur-sop"
                                ? 72
                                : id === "tempe-orek"
                                  ? 30
                                  : id === "nasi-putih"
                                    ? 15
                                    : id === "ayam-goreng"
                                      ? 10
                                      : 5,
                          }))
                    }
                    photo={step === "analyzing" ? photo : undefined}
                    beam={step === "analyzing"}
                    seed={step === "analyzing" ? seed : 7}
                    className="absolute inset-0 h-full w-full"
                    title={
                      step === "analyzing"
                        ? "Ompreng sedang dibaca"
                        : "Pratinjau kamera: ompreng contoh untuk mode demo"
                    }
                  />
                )}
                {step !== "error" && (
                  <svg
                    viewBox="0 0 420 280"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    aria-hidden
                  >
                    {/* garis panduan bentuk ompreng */}
                    <g
                      fill="none"
                      stroke="#fff"
                      strokeOpacity={step === "analyzing" ? 0.25 : 0.85}
                      strokeWidth="2.2"
                      strokeDasharray="10 7"
                    >
                      <rect x="4" y="4" width="412" height="272" rx="30" />
                      <path
                        d="M146 22v88M274 22v88M22 116h376M246 122v136"
                        strokeOpacity="0.5"
                      />
                    </g>
                    {[
                      [4, 4],
                      [416, 4],
                      [4, 276],
                      [416, 276],
                    ].map(([x, y], i) => (
                      <path
                        key={i}
                        d={`M${x} ${y + (y < 100 ? 34 : -34)} V${y} H${x + (x < 100 ? 34 : -34)}`}
                        stroke="rgb(76 192 127)"
                        strokeWidth="5"
                        fill="none"
                        strokeLinecap="round"
                      />
                    ))}
                  </svg>
                )}
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 text-[13.5px] text-[#b6c1b9]">
                <span
                  className="scan-msg inline-flex items-center gap-2"
                  aria-live="polite"
                >
                  {step === "analyzing" ? (
                    <>
                      <span
                        className="h-2 w-2 animate-pulse rounded-full bg-[#4cc07f]"
                        aria-hidden
                      />{" "}
                      Simulasi pembacaan ompreng…
                    </>
                  ) : step === "error" ? (
                    "Tidak ada yang disimpan."
                  ) : cam === "on" ? (
                    "Kamera aktif. Sejajarkan ompreng dengan garis putus."
                  ) : (
                    <>
                      <Sun className="h-4 w-4" aria-hidden /> Foto dari atas,
                      cahaya cukup, seluruh ompreng masuk bingkai.
                    </>
                  )}
                </span>
                {cam === "off" && step === "camera" && (
                  <span className="hidden shrink-0 text-[#8f9b93] md:inline">
                    Ompreng contoh (mode demo)
                  </span>
                )}
              </div>
            </div>

            {step === "camera" && (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  onClick={capture}
                  className="btn btn-accent h-14 flex-1 text-[16px] md:flex-none md:px-8"
                >
                  <Camera className="h-5 w-5" aria-hidden /> Ambil foto
                </button>
                <button
                  onClick={() => fileRef.current?.click()}
                  className="btn btn-outline h-14 flex-1 md:flex-none"
                >
                  <ImageUp className="h-5 w-5" aria-hidden /> Unggah dari galeri
                </button>
                {cam !== "on" && (
                  <button
                    onClick={startCam}
                    className="btn btn-ghost h-14 text-ink-2"
                    disabled={cam === "denied"}
                  >
                    <Video className="h-5 w-5" aria-hidden />{" "}
                    {cam === "denied"
                      ? "Kamera tidak diizinkan"
                      : "Pakai kamera perangkat"}
                  </button>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="sr-only"
                  tabIndex={-1}
                  aria-hidden
                  onChange={(e) => {
                    onFile(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </div>
            )}
            {step === "analyzing" && (
              <div className="mt-4 space-y-2.5" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-[58px] animate-pulse rounded-lg bg-sunken"
                    style={{ animationDelay: `${i * 120}ms` }}
                  />
                ))}
              </div>
            )}
          </div>

          <aside className="order-1 space-y-4 lg:order-2">
            <div className="panel p-4">
              <label htmlFor="sekolah" className="label">
                Sekolah
              </label>
              <select
                id="sekolah"
                value={schoolId}
                onChange={(e) => setSchoolId(e.target.value)}
                disabled={step === "analyzing"}
                className="field mt-1.5 appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%235f6b63%22 stroke-width=%222.2%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:18px] bg-[right_12px_center] bg-no-repeat pr-10 font-semibold"
              >
                {SCHOOLS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <div className="mt-4">
                <div className="label">Menu hari ini</div>
                <p className="text-[12.5px] text-ink-3">
                  Terisi otomatis dari jadwal menu.
                </p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {menu.map((id) => (
                    <li
                      key={id}
                      className="rounded-full border border-line bg-sunken/60 px-3 py-1.5 text-[13.5px] font-semibold"
                    >
                      {dish(id).name}
                      <span className="sr-only">
                        , {SLOT_LABEL[dish(id).slot]}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="hidden rounded-lg border border-dashed border-line p-4 text-[14px] text-ink-2 lg:block">
              <p className="font-semibold text-ink">Tips foto yang terbaca</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Pegang HP sejajar di atas ompreng.</li>
                <li>Hindari bayangan tangan di atas sekat.</li>
                <li>Satu foto untuk satu ompreng.</li>
              </ul>
            </div>
          </aside>
        </div>
      )}

      {step === "result" && (
        <>
          <ResultView
            items={items}
            photo={photo}
            confidence={confidence}
            editing={editing}
            seed={seed}
            animate={!corrected}
            onChange={(x) => {
              setItems(x);
              setCorrected(true);
            }}
            actions={actionBar}
          />
          <div className="sticky bottom-24 z-20 mt-5 lg:hidden">
            {actionBar}
          </div>
        </>
      )}
    </div>
  );
}
