"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Play } from "lucide-react";
import { Logo, ThemeToggle } from "@/components/ui";
import { Tray } from "@/components/Tray";

export default function Masuk() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [emailErr, setEmailErr] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !pw)
      return setErr("Isi email dan kata sandi terlebih dahulu.");
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      setErr(
        "Masuk dengan akun belum tersedia pada pratinjau ini. Tekan “Masuk sebagai demo” untuk mencoba.",
      );
    }, 700);
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-5 py-6 md:px-12">
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="Ke beranda PiringCek">
            <Logo />
          </Link>
          <ThemeToggle />
        </div>
        <main className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-10">
          <h1 className="text-[30px] font-extrabold leading-tight">
            Masuk ke PiringCek
          </h1>
          <p className="mt-2 text-[15px] text-ink-2">
            Untuk petugas dan ahli gizi SPPG.
          </p>

          <button
            onClick={() => router.push("/dasbor/")}
            className="btn btn-accent mt-7 h-14 w-full text-[16px]"
          >
            <Play className="h-[18px] w-[18px] fill-current" aria-hidden />{" "}
            Masuk sebagai demo
          </button>
          <p className="mt-2 text-center text-[13px] text-ink-3">
            Tanpa akun. Memakai data contoh SPPG Denpasar Barat 03.
          </p>

          <div className="my-7 flex items-center gap-3 text-[13px] text-ink-3">
            <span className="h-px flex-1 bg-line" /> akun produksi (belum
            tersedia) <span className="h-px flex-1 bg-line" />
          </div>

          <form onSubmit={submit} noValidate className="space-y-4">
            {err && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-md bg-high-soft px-3.5 py-3 text-[14px] font-medium text-high"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                {err}
              </div>
            )}
            <div>
              <label htmlFor="email" className="label">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErr(null);
                  setEmailErr(null);
                }}
                onBlur={() =>
                  setEmailErr(
                    email && !/^\S+@\S+\.\S+$/.test(email)
                      ? "Tulis email lengkap, contoh nama@sppg.go.id."
                      : null,
                  )
                }
                className="field mt-1.5"
                placeholder="nama@sppg.go.id"
                aria-invalid={!!err || !!emailErr}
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
                Kata sandi
              </label>
              <div className="relative mt-1.5">
                <input
                  id="pw"
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  value={pw}
                  onChange={(e) => {
                    setPw(e.target.value);
                    setErr(null);
                  }}
                  className="field pr-12"
                  aria-invalid={!!err}
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute right-0 top-0 grid h-11 w-11 place-items-center text-ink-3 hover:text-ink"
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
            </div>
            <button
              type="submit"
              disabled={busy}
              className="btn btn-outline w-full"
            >
              {busy ? "Memeriksa…" : "Masuk"}
            </button>
          </form>
        </main>
        <Link
          href="/"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-[14px] font-semibold text-ink-2 hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Kembali ke beranda
        </Link>
      </div>

      <aside className="login-photo relative hidden overflow-hidden lg:block">
        <img
          src="/images/vegetables.jpg"
          alt="Sajian sayuran segar"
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
