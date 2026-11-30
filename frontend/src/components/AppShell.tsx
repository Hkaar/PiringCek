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
  useEffect(() => {
    document.title = `${NAV.find((n) => path.startsWith(n.href.slice(0, -1)))?.label || "PiringCek"} · PiringCek`;
  }, [path]);

  return (
    <div className="app-shell min-h-dvh lg:grid lg:grid-cols-[256px_1fr]">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-panel focus:px-4 focus:py-2"
      >
        Lewati ke konten
      </a>

      {/* Sidebar desktop */}
      <aside className="no-print sticky top-0 hidden h-dvh flex-col border-r border-line bg-panel px-4 py-5 lg:flex">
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
          <div className="text-[12.5px] text-ink-3">
            {new Date().toLocaleDateString("id-ID", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </div>
        </div>
        <nav className="mt-5 flex flex-col gap-0.5" aria-label="Navigasi utama">
          {NAV.map(({ href, label, icon: Icon }) => {
            const on = active(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={on ? "page" : undefined}
                className={`group relative flex min-h-[44px] items-center gap-3 rounded-md px-3 text-[14.5px] font-semibold transition-colors ${
                  on
                    ? "bg-brand-soft text-brand"
                    : "text-ink-2 hover:bg-sunken hover:text-ink"
                }`}
              >
                <Icon
                  className="h-[19px] w-[19px]"
                  strokeWidth={on ? 2.4 : 2}
                  aria-hidden
                />
                {label}
              </Link>
            );
          })}
          <Link
            href="/daya-terima/"
            className="mt-3 flex min-h-[44px] items-center gap-3 rounded-md border border-dashed border-line px-3 text-[14.5px] font-semibold text-ink-2 hover:border-ink-3/60 hover:text-ink"
          >
            <QrCode className="h-[19px] w-[19px]" aria-hidden />
            Formulir daya terima
          </Link>
        </nav>
        <div className="mt-auto space-y-3">
          <div className="flex items-center gap-3 rounded-md px-2 py-2">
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
              <div className="truncate text-[12.5px] text-ink-3">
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
            <LogOut className="h-[18px] w-[18px]" aria-hidden /> Keluar
          </button>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="app-topbar">
          <span>
            <LayoutDashboard size={15} /> Ruang kerja dapur{" "}
            <span aria-hidden> / </span>{" "}
            {NAV.find((n) => active(n.href))?.label || "PiringCek"}
          </span>
          <span>
            {remote ? (
              <b>Data dari server</b>
            ) : (
              <>
                <b>Mode demo</b> Data tersimpan di perangkat ini
              </>
            )}
          </span>
        </div>
        {/* Header mobile */}
        <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-bg/90 px-4 backdrop-blur lg:hidden">
          <Link href="/dasbor/" aria-label="Dasbor PiringCek">
            <Logo />
          </Link>
          <div className="flex items-center gap-1">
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
          className="mx-auto w-full max-w-[1180px] px-4 pb-32 pt-6 md:px-8 lg:pb-14 lg:pt-9"
        >
          {error && (
            <div
              role="alert"
              className="mb-5 flex flex-wrap items-center gap-3 rounded-lg border border-high/40 bg-high-soft px-4 py-3 text-[14px] font-semibold text-high"
            >
              <span className="flex-1">{error}</span>
              <button
                type="button"
                className="btn btn-ghost min-h-[40px] px-3"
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
        className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-line bg-panel/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
        aria-label="Navigasi utama"
      >
        <ul className="mx-auto grid max-w-md grid-cols-5 items-end px-2">
          {MOBILE.map((n, i) =>
            n ? (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={active(n.href) ? "page" : undefined}
                  className={`flex min-h-[58px] flex-col items-center justify-center gap-1 text-[11.5px] font-semibold ${
                    active(n.href) ? "text-brand" : "text-ink-3"
                  }`}
                >
                  <n.icon
                    className="h-[21px] w-[21px]"
                    strokeWidth={active(n.href) ? 2.4 : 2}
                    aria-hidden
                  />
                  {n.label}
                </Link>
              </li>
            ) : (
              <li key={i} className="flex justify-center">
                <Link
                  href="/scan/"
                  aria-label="Scan ompreng"
                  aria-current={onScan ? "page" : undefined}
                  className="-mt-7 flex h-[64px] w-[64px] flex-col items-center justify-center rounded-[20px] bg-accent text-accent-ink shadow-float ring-4 ring-bg transition-transform active:scale-95"
                >
                  <Camera className="h-6 w-6" strokeWidth={2.3} aria-hidden />
                  <span className="text-[10.5px] font-bold">Scan</span>
                </Link>
              </li>
            ),
          )}
        </ul>
      </nav>
    </div>
  );
}
