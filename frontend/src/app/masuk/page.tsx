"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
  Play,
  ShieldCheck,
} from "lucide-react";
import { Logo, ThemeToggle } from "@/components/ui";
import { PRESET_ACCOUNTS, useAuth } from "@/lib/auth";

export default function Masuk() {
  const router = useRouter();
  const { signIn, signInAsDemo } = useAuth();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [emailErr, setEmailErr] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const pwRef = useRef<HTMLInputElement>(null);
  const [preset, setPreset] = useState<string | null>(null);

  const fillAccount = (accountEmail: string) => {
    setEmail(accountEmail);
    setPw(accountEmail.includes("admin") ? "password123" : "sppg2026");
    setPreset(accountEmail);
    setErr(null);
    setEmailErr(null);
    setPwErr(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !pw) {
      setEmailErr(email ? null : "Isi email.");
      setPwErr(pw ? null : "Isi kata sandi.");
      (email ? pwRef : emailRef).current?.focus();
      return;
    }
    setBusy(true);
    setErr(null);
    setSuccessMsg(null);

    const res = await signIn(email, pw);
    setBusy(false);

    if (res.success) {
      setSuccessMsg("Autentikasi berhasil! Mengalihkan ke Ruang Kerja…");
      setTimeout(() => {
        router.push("/dasbor/");
      }, 750);
    } else {
      setErr(res.error || "Gagal masuk. Periksa kembali email dan kata sandi.");
    }
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-5 py-6 md:px-12">
        <header className="flex items-center justify-between">
          <Link
            href="/"
            aria-label="Ke beranda PiringCek"
            className="inline-flex min-h-[44px] items-center"
          >
            <Logo />
          </Link>
          <ThemeToggle />
        </header>
        <main className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-8">
          <h1 className="text-[30px] font-extrabold leading-tight">
            Masuk ke PiringCek
          </h1>
          <p className="mt-2 text-[15px] text-ink-2">
            Sistem Informasi Sisa Makanan SPPG Makan Bergizi Gratis.
          </p>

          <button
            onClick={() => {
              signInAsDemo("petugas");
              router.push("/dasbor/");
            }}
            className="btn btn-accent btn-lg mt-6 w-full"
          >
            <Play className="h-[18px] w-[18px] fill-current" aria-hidden />{" "}
            Masuk Cepat (Mode Demo Instan)
          </button>
          <p className="mt-2 text-center text-[13px] text-ink-3">
            Langsung masuk menggunakan data contoh SPPG Denpasar Barat 03.
          </p>

          <div className="my-6 flex items-center gap-3 text-[13px] font-semibold text-ink-3">
            <span className="h-px flex-1 bg-line" /> ATAU MASUK DENGAN AKUN{" "}
            <span className="h-px flex-1 bg-line" />
          </div>

          <form onSubmit={submit} noValidate className="space-y-4">
            {err && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-high/30 bg-high-soft px-3.5 py-3 text-[14px] font-semibold text-high"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-high" aria-hidden />
                <span>{err}</span>
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-lg border border-brand/25 bg-brand-soft px-3.5 py-3 text-[14px] font-bold text-brand"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <span>{successMsg}</span>
              </div>
            )}

            <div>
              <label htmlFor="email" className="label">
                Email Petugas / Ahli Gizi
              </label>
              <input
                id="email"
                ref={emailRef}
                type="email"
                autoComplete="email"
                required
                disabled={busy || !!successMsg}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErr(null);
                  setEmailErr(null);
                }}
                onBlur={() => {
                  if (email && !/^\S+@\S+\.\S+$/.test(email)) {
                    setEmailErr("Tulis email lengkap, contoh gizi@sppg.go.id.");
                  }
                }}
                className="field mt-1.5"
                placeholder="nama@sppg.go.id"
                aria-invalid={!!emailErr}
                aria-describedby={emailErr ? "email-err" : undefined}
              />
              {emailErr && (
                <p
                  id="email-err"
                  className="mt-1.5 text-[13px] font-medium text-high"
                >
                  {emailErr}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="pw" className="label">
                Kata Sandi
              </label>
              <div className="relative mt-1.5">
                <input
                  id="pw"
                  ref={pwRef}
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  disabled={busy || !!successMsg}
                  value={pw}
                  onChange={(e) => {
                    setPw(e.target.value);
                    setErr(null);
                    setPwErr(null);
                  }}
                  className="field pr-12"
                  placeholder="Kata sandi akun"
                  aria-invalid={!!pwErr}
                  aria-describedby={pwErr ? "pw-err" : undefined}
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  disabled={busy || !!successMsg}
                  className="absolute right-0 top-0 grid h-11 w-11 place-items-center text-ink-3 hover:text-ink disabled:opacity-50"
                  aria-label={
                    show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
                  }
                >
                  {show ? (
                    <EyeOff className="h-[18px] w-[18px]" aria-hidden />
                  ) : (
                    <Eye className="h-[18px] w-[18px]" aria-hidden />
                  )}
                </button>
              </div>
              {pwErr && (
                <p id="pw-err" className="mt-1.5 text-[13px] font-medium text-high">
                  {pwErr}
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={busy || !!successMsg}
              className={`btn btn-primary h-12 w-full text-[15px] font-bold transition-all ${
                busy ? "opacity-90 cursor-wait" : ""
              }`}
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 motion-safe:animate-spin shrink-0" aria-hidden />
                  <span>Memverifikasi akun…</span>
                </>
              ) : successMsg ? (
                <>
                  <Check className="h-4 w-4 shrink-0" aria-hidden />
                  <span>Berhasil Masuk!</span>
                </>
              ) : (
                <>
                  <LogIn className="h-[18px] w-[18px] shrink-0" aria-hidden />
                  <span>Masuk ke Ruang Kerja</span>
                </>
              )}
            </button>
          </form>

          {/* Akun demo siap pakai */}
          <section
            aria-labelledby="akun-demo"
            className="mt-6 rounded-lg border border-line bg-sunken/60 p-3.5"
          >
            <h2
              id="akun-demo"
              className="flex items-center gap-1.5 text-[13px] font-bold tracking-normal text-ink"
            >
              <ShieldCheck className="h-4 w-4 text-brand" /> Akun demo untuk
              pengujian
            </h2>
            <ul className="mt-2.5 space-y-1.5">
              {PRESET_ACCOUNTS.map((acc) => (
                <li key={acc.email}>
                  <button
                    type="button"
                    onClick={() => fillAccount(acc.email)}
                    aria-pressed={preset === acc.email}
                    className={`flex min-h-[44px] w-full items-center justify-between rounded-md border px-3 py-2 text-left text-[13px] transition-colors hover:border-brand hover:bg-brand-soft/40 ${
                      preset === acc.email
                        ? "border-brand bg-brand-soft/40"
                        : "border-line bg-panel"
                    }`}
                  >
                    <span>
                      <span className="block font-semibold text-ink">
                        {acc.name}
                      </span>
                      <span className="block text-[12px] text-ink-3">
                        {acc.email} · {acc.roleLabel}
                      </span>
                    </span>
                    <span className="text-[12px] font-semibold text-brand">
                      {preset === acc.email ? "Terisi" : "Pilih"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[12px] text-ink-3">
              Kata sandi uji coba:{" "}
              <code className="font-mono">
                {preset?.includes("admin") ? "password123" : "sppg2026"}
              </code>
            </p>
          </section>
        </main>
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-semibold text-ink-2 hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Kembali ke beranda
        </Link>
      </div>

      <aside className="login-photo on-forest relative hidden overflow-hidden lg:block">
        <img
          src="/images/vegetables.jpg"
          alt=""
          width="1000"
          height="1000"
        />
        <div className="login-story">
          <h2>Gizi yang baik dimulai dari perhatian kecil.</h2>
          <div>
            <p>
              Pahami apa yang tersisa hari ini, supaya sajian esok hari lebih
              disukai.
            </p>
            <small>Foto makanan ilustratif · Unsplash</small>
          </div>
        </div>
      </aside>
    </div>
  );
}
