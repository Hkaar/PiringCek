"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Camera,
  ClipboardList,
  FileSpreadsheet,
  History,
  LayoutDashboard,
  LogOut,
  QrCode,
  Settings2,
} from "lucide-react";
import { Logo, ThemeToggle } from "./ui";
import { SPPG, TODAY, fmtDate } from "@/lib/data";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";

const NAV = [
  { href: "/dasbor/", label: "Dasbor", icon: LayoutDashboard },
  { href: "/scan/", label: "Scan ompreng", icon: Camera },
  { href: "/riwayat/", label: "Riwayat", icon: History },
  { href: "/insight/", label: "Analisis menu", icon: BarChart3 },
  { href: "/rekap/", label: "Rekap Pasal 6", icon: FileSpreadsheet },
  { href: "/menu/", label: "Menu & gramasi", icon: Settings2 },
];

const MOBILE = [
  { href: "/dasbor/", label: "Dasbor", icon: LayoutDashboard },
  { href: "/riwayat/", label: "Riwayat", icon: History },
  null,
  { href: "/insight/", label: "Analisis", icon: BarChart3 },
  { href: "/rekap/", label: "Rekap", icon: ClipboardList },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { error, ready, refresh, remote } = useStore();
  const { user, signOut } = useAuth();
  const active = (href: string) =>
    path === href || path === href.slice(0, -1) || path.startsWith(href);
  const onScan = path.startsWith("/scan");
  const current = NAV.find((n) => active(n.href));
  useEffect(() => {
    document.title = `${NAV.find((n) => path.startsWith(n.href.slice(0, -1)))?.label || "PiringCek"} · PiringCek`;
  }, [path]);

  return (
    <div className="app-shell min-h-dvh lg:grid lg:grid-cols-[264px_1fr]">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-panel focus:px-4 focus:py-2"
      >
        Lewati ke konten
      </a>

      {/* Sidebar desktop */}
      <div className="no-print sticky top-0 hidden h-dvh flex-col border-r border-line bg-panel px-4 py-6 lg:flex">
        <Link
          href="/"
          className="rounded-md px-2 py-1"
          aria-label="PiringCek, ke beranda"
        >
          <Logo />
        </Link>
        <div className="mx-2 mt-5 rounded-md bg-sunken px-3 py-2.5">
          <div className="text-[13px] font-bold text-ink">
            {user?.sppgName || SPPG}
          </div>
          <div className="text-[13px] text-ink-3">
            {new Date().toLocaleDateString("id-ID", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </div>
        </div>
        <p
          id="nav-utama"
          className="mt-6 px-3 text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-3"
        >
          Menu utama
        </p>
        <nav className="mt-2 flex flex-col gap-1" aria-labelledby="nav-utama">
          {NAV.map(({ href, label, icon: Icon }) => {
            const on = active(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={on ? "page" : undefined}
                className={`group relative flex min-h-[44px] items-center gap-3 rounded-md px-3 text-[15px] font-semibold transition-colors ${
                  on
                    ? "bg-brand text-brand-ink shadow-sm"
                    : "text-ink-2 hover:bg-sunken hover:text-ink"
                }`}
              >
                <Icon
                  className="h-[19px] w-[19px]"
                  strokeWidth={on ? 2.4 : 2}
                />
                {label}
              </Link>
            );
          })}
          <Link
            href="/daya-terima/"
            className="mt-3 flex min-h-[44px] items-center gap-3 rounded-md border border-dashed border-line-strong px-3 text-[15px] font-semibold text-ink-2 hover:border-ink-3/60 hover:text-ink"
          >
            <QrCode className="h-[19px] w-[19px]" />
            Formulir daya terima
          </Link>
        </nav>
        <div className="mt-auto space-y-3">
          <div className="flex items-center gap-3 rounded-md border border-line p-3">
            <div
              className="grid h-9 w-9 place-items-center rounded-full bg-brand text-[13px] font-bold text-brand-ink"
              aria-hidden
            >
              {user?.avatarInitials || "PD"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[14px] font-semibold">
                {user?.name || "Petugas Demo"}
              </div>
              <div className="truncate text-[13px] text-ink-3">
                {user?.roleLabel || (remote ? "Data dari server" : "Mode demo, data contoh")}
              </div>
            </div>
            <ThemeToggle />
          </div>
          <button
            type="button"
            onClick={() => void signOut()}
            className="btn btn-ghost w-full justify-start text-ink-2"
          >
            <LogOut className="h-[18px] w-[18px]" /> Keluar
          </button>
        </div>
      </div>

      <div className="min-w-0">
        <header className="no-print sticky top-0 z-30 hidden h-16 items-center justify-between border-b border-line bg-panel/95 px-8 backdrop-blur lg:flex">
          <nav aria-label="Lokasi halaman">
            <ol className="flex items-center gap-2 text-[14px] text-ink-2">
              <li>Ruang kerja dapur</li>
              <li aria-hidden>/</li>
              <li
                aria-current="page"
                className="flex items-center gap-1.5 font-semibold text-ink"
              >
                {current && <current.icon size={15} />}
                {current?.label || "PiringCek"}
              </li>
            </ol>
          </nav>
          <div className="flex items-center gap-3">
            <span className="badge bg-brand-soft text-brand">
              {remote ? "Data dari server" : "Mode demo · data di perangkat ini"}
            </span>
            <div
              className="grid h-9 w-9 place-items-center rounded-full bg-brand text-[13px] font-bold text-brand-ink"
              aria-hidden
            >
              {user?.avatarInitials || "PD"}
            </div>
            <span className="text-[14px] font-semibold">
              {user?.name || "Petugas Demo"}
            </span>
          </div>
        </header>
        {/* Header mobile */}
        <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-bg/90 px-4 backdrop-blur lg:hidden">
          <Link href="/dasbor/" aria-label="Dasbor PiringCek">
            <Logo />
          </Link>
          <div className="flex items-center gap-1">
            <Link
              href="/daya-terima/"
              aria-label="Formulir daya terima"
              className="btn btn-ghost h-11 w-11 px-0"
            >
              <QrCode className="h-5 w-5" />
            </Link>
            <Link
              href="/menu/"
              className="btn btn-ghost h-11 w-11 px-0"
              aria-label="Menu & gramasi"
            >
              <Settings2 className="h-5 w-5" aria-hidden />
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main
          id="konten"
          className="mx-auto w-full max-w-[1180px] px-4 pb-36 pt-6 md:px-8 lg:pb-14 lg:pt-9"
        >
          {error && (
            <div
              role="alert"
              className="mb-5 flex flex-wrap items-center gap-3 rounded-lg border border-high/40 bg-high-soft px-4 py-3 text-[14px] font-semibold text-high"
            >
              <span className="flex-1">{error}</span>
              <button
                type="button"
                className="btn btn-ghost min-h-[44px] px-3"
                onClick={() => void refresh()}
              >
                Coba lagi
              </button>
            </div>
          )}
          {remote && !ready ? (
            <p role="status" className="py-10 text-ink-2">
              Memuat data…
            </p>
          ) : (
            children
          )}
        </main>
      </div>

      {/* Navigasi bawah mobile */}
      <nav
        className="no-print fixed inset-x-3 bottom-3 z-40 mb-[env(safe-area-inset-bottom)] rounded-[20px] border border-line bg-panel/95 shadow-float backdrop-blur lg:hidden"
        aria-label="Navigasi utama"
      >
        <ul className="mx-auto grid max-w-md grid-cols-5 items-end px-2">
          {MOBILE.map((n, i) =>
            n ? (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={active(n.href) ? "page" : undefined}
                  className={`flex min-h-[60px] flex-col items-center justify-center gap-1 text-[12px] font-semibold ${
                    active(n.href) ? "text-brand" : "text-ink-3"
                  }`}
                >
                  <n.icon
                    className="h-[21px] w-[21px]"
                    strokeWidth={active(n.href) ? 2.4 : 2}
                  />
                  {n.label}
                  {active(n.href) && (
                    <span className="h-1 w-1 rounded-full bg-brand" aria-hidden />
                  )}
                </Link>
              </li>
            ) : (
              <li key={i} className="flex justify-center">
                <Link
                  href="/scan/"
                  aria-label="Scan ompreng"
                  aria-current={onScan ? "page" : undefined}
                  className="-mt-6 flex h-[60px] w-[60px] flex-col items-center justify-center rounded-[18px] bg-accent text-accent-ink shadow-float ring-4 ring-bg transition-transform active:scale-95"
                >
                  <Camera className="h-6 w-6" strokeWidth={2.3} />
                  <span className="text-[12px] font-bold">Scan</span>
                </Link>
              </li>
            ),
          )}
        </ul>
      </nav>
    </div>
  );
}
