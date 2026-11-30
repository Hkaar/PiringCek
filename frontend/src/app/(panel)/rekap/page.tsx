"use client";

import { useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { FileDown, Printer, Scale } from "lucide-react";
import { useStore } from "@/lib/store";
import { lastDays, recap } from "@/lib/agg";
import { SCHOOLS, SPPG, fmt, fmtDate, school } from "@/lib/data";
import { PageHead, SegmentedControl } from "@/components/ui";

const PERIODS = [
  { id: 1, label: "Harian" },
  { id: 6, label: "Mingguan" },
  { id: 26, label: "Bulanan" },
];

export default function Rekap() {
  const { scans, acceptance } = useStore();
  const [period, setPeriod] = useState(6);
  const [sch, setSch] = useState("");
  const days = useMemo(() => lastDays(period, scans), [period, scans]);
  const rows = useMemo(
    () => recap(scans, acceptance, days, sch || undefined),
    [scans, acceptance, period, sch],
  ); // eslint-disable-line
  const trayCount = scans.filter(
    (s) => days.includes(s.date) && (!sch || s.schoolId === sch),
  ).length;
  const total = rows.reduce((t, r) => t + r.kg, 0);
  const byCat = useMemo(() => {
    const m = new Map<string, number>();
    rows.forEach((r) => m.set(r.category, (m.get(r.category) ?? 0) + r.kg));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [rows]);
  const range = `${fmtDate(days[0], { day: "numeric", month: "long", year: "numeric" })}${days.length > 1 ? ` sampai ${fmtDate(days[days.length - 1], { day: "numeric", month: "long", year: "numeric" })}` : ""}`;
  const scope = sch ? school(sch).name : "Semua sekolah";

  const exportXlsx = () => {
    const wsData: (string | number | null)[][] = [
      ["Rekap Data Sisa Pangan (Peraturan BGN No. 1/2026 Pasal 6)"],
      [`SPPG: ${SPPG}`, `Cakupan: ${scope}`, `Periode: ${range}`],
      [],
      [
        "Tanggal",
        "Kategori Pangan",
        "Menu",
        "Berat Sisa (kg)",
        "Jumlah Ompreng",
        "Skor Daya Terima (1-5)",
      ],
      ...rows.map((r) => [
        r.date,
        r.category,
        r.menu,
        Number(r.kg.toFixed(3)),
        r.trays,
        r.acceptance > 0 ? Number(r.acceptance.toFixed(2)) : null,
      ]),
      [
        "Total",
        "",
        "",
        Number(total.toFixed(3)),
        rows.reduce((s, r) => s + r.trays, 0),
        "",
      ],
    ];

    const ws = XLSX.utils.aoa_to_sheet(wsData);

    // Set lebar kolom yang proporsional dan rapi
    ws["!cols"] = [
      { wch: 14 },
      { wch: 20 },
      { wch: 32 },
      { wch: 16 },
      { wch: 18 },
      { wch: 24 },
    ];

    // Formula excel dinamis untuk baris total jika ada data
    if (rows.length > 0) {
      const totalRow = 4 + rows.length + 1;
      ws[`D${totalRow}`] = {
        t: "n",
        f: `SUM(D5:D${4 + rows.length})`,
        v: Number(total.toFixed(3)),
      };
      ws[`E${totalRow}`] = {
        t: "n",
        f: `SUM(E5:E${4 + rows.length})`,
        v: rows.reduce((s, r) => s + r.trays, 0),
      };
    }

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Rekap Sisa Pangan");

    const startD = days[0] ?? "awal";
    const endD = days[days.length - 1] ?? "akhir";
    XLSX.writeFile(wb, `rekap-sisa-pangan-${startD}_${endD}.xlsx`);
  };

  const csv = () => {
    const head = [
      "Tanggal",
      "Kategori pangan",
      "Menu",
      "Berat sisa (kg)",
      "Jumlah ompreng",
      "Skor daya terima rata-rata (1-5)",
    ];
    const body = rows.map((r) => [
      r.date,
      r.category,
      r.menu,
      r.kg.toFixed(3).replace(".", ","),
      r.trays,
      r.acceptance.toFixed(1).replace(".", ","),
    ]);
    const lines = [
      [`Rekap Data Sisa Pangan (mengacu Peraturan BGN No. 1/2026 Pasal 6)`],
      [`${SPPG}; ${scope}; ${range}`],
      [],
      head,
      ...body,
      [],
      ["Total", "", "", total.toFixed(3).replace(".", ",")],
    ];
    const text =
      "﻿" +
      lines
        .map((l) =>
          l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";"),
        )
        .join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([text], { type: "text/csv;charset=utf-8" }),
    );
    const startD = days[0] ?? "awal";
    const endD = days[days.length - 1] ?? "akhir";
    a.download = `rekap-sisa-pangan-${startD}_${endD}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <>
      <div className="no-print">
        <PageHead
          title="Rekap data sisa pangan"
          desc="Berat sisa per kategori pangan dan skor daya terima, siap diunduh sebagai data pendukung."
        >
          <button
            type="button"
            onClick={() => window.print()}
            className="btn btn-outline"
          >
            <Printer className="h-[18px] w-[18px]" aria-hidden /> Cetak / simpan PDF
          </button>
          <button type="button" onClick={exportXlsx} className="btn btn-primary">
            <FileDown className="h-[18px] w-[18px]" aria-hidden /> Unduh Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={csv}
            className="btn btn-ghost text-[13px] text-ink-3 hover:text-ink"
            title="Unduh format teks CSV"
          >
            Format .csv
          </button>
        </PageHead>

        <div className="mb-6 flex flex-wrap items-end gap-3">
          <SegmentedControl
            label="Periode"
            options={PERIODS}
            value={period}
            onChange={setPeriod}
          />
          <label htmlFor="sch" className="sr-only">
            Sekolah
          </label>
          <select
            id="sch"
            value={sch}
            onChange={(e) => setSch(e.target.value)}
            className="field w-auto min-w-[200px] font-semibold"
          >
            <option value="">Semua sekolah</option>
            {SCHOOLS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Dokumen rekap: tampilan layar = tampilan cetak */}
      <article className="panel overflow-hidden print:border-0">
        <header className="border-b border-line px-5 py-5 md:px-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-[19px] font-extrabold leading-snug md:text-[21px]">
                Rekap Data Sisa Pangan
              </h2>
              <p className="text-[14px] font-semibold text-info">
                Mengacu Peraturan BGN No. 1/2026 Pasal 6
              </p>
            </div>
            <dl className="num grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 text-[14px]">
              <dt className="text-ink-3">SPPG</dt>
              <dd className="font-semibold">{SPPG}</dd>
              <dt className="text-ink-3">Cakupan</dt>
              <dd className="font-semibold">{scope}</dd>
              <dt className="text-ink-3">Periode</dt>
              <dd className="font-semibold">{range}</dd>
            </dl>
          </div>
        </header>

        <div className="grid border-b border-line md:grid-cols-[minmax(0,14rem)_1fr]">
          <div className="border-b border-line px-5 py-5 md:border-b-0 md:border-r md:px-7">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-ink-2">
              <Scale className="h-4 w-4" aria-hidden /> Total berat sisa
            </div>
            <div className="num mt-1 text-[36px] font-extrabold leading-none tracking-[-0.03em]">
              {fmt(total, 2)}
              <span className="ml-1.5 text-[15px] font-semibold text-ink-3">
                kg
              </span>
            </div>
            <div className="num mt-1.5 text-[13px] text-ink-3">
              dari {fmt(trayCount)} ompreng terdata
            </div>
          </div>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-3 px-5 py-5 sm:grid-cols-3 md:px-7 lg:grid-cols-5">
            {byCat.map(([c, kg]) => (
              <li key={c}>
                <div className="text-[13px] font-semibold text-ink-2">
                  {c}
                </div>
                <div className="num text-[18px] font-bold">{fmt(kg, 2)} kg</div>
                <div className="mt-1.5 h-1.5 rounded-full bg-sunken">
                  <div
                    className="h-full rounded-full bg-brand"
                    style={{ width: `${(kg / (byCat[0]?.[1] || 1)) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div
          className="overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label="Tabel rekap, geser untuk melihat kolom lain"
        >
          <table className="w-full min-w-[760px] text-left text-[14px]">
            <caption className="sr-only">
              Rekap berat sisa per tanggal dan kategori pangan
            </caption>
            <thead>
              <tr className="border-b border-line bg-sunken/60 text-[13px] font-semibold text-ink-2">
                <th scope="col" className="px-5 py-2.5 md:pl-7">
                  Tanggal
                </th>
                <th scope="col" className="px-3 py-2.5">
                  Kategori pangan
                </th>
                <th scope="col" className="px-3 py-2.5">
                  Menu
                </th>
                <th scope="col" className="px-3 py-2.5 text-right">
                  Berat sisa (kg)
                </th>
                <th scope="col" className="px-5 py-2.5 text-right md:pr-7">
                  Daya terima (1–5)
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const first = i === 0 || rows[i - 1].date !== r.date;
                return (
                  <tr
                    key={r.date + r.category}
                    className={
                      first && i
                        ? "border-t-2 border-line"
                        : "border-t border-line/60"
                    }
                  >
                    {first ? (
                      <th
                        scope="row"
                        className="num whitespace-nowrap px-5 py-2.5 text-left align-top font-semibold md:pl-7"
                      >
                        {fmtDate(r.date, {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                        })}
                      </th>
                    ) : (
                      <td className="num whitespace-nowrap px-5 py-2.5 align-top font-semibold md:pl-7">
                        <span className="sr-only">
                          {fmtDate(r.date, {
                            weekday: "short",
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                      </td>
                    )}
                    <td className="px-3 py-2.5">{r.category}</td>
                    <td className="px-3 py-2.5 text-ink-2">{r.menu}</td>
                    <td className="num px-3 py-2.5 text-right font-semibold">
                      {fmt(r.kg, 2)}
                    </td>
                    <td className="num px-5 py-2.5 text-right md:pr-7">
                      {r.acceptance ? fmt(r.acceptance, 1) : "–"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-ink/70 font-bold">
                <td colSpan={3} className="px-5 py-3 md:pl-7">
                  Total
                </td>
                <td className="num px-3 py-3 text-right">{fmt(total, 2)}</td>
                <td className="px-5 py-3 md:pr-7" />
              </tr>
            </tfoot>
          </table>
        </div>

        <footer className="border-t border-line bg-info-soft/60 px-5 py-4 text-[14px] leading-relaxed text-ink-2 md:px-7">
          <strong className="text-ink">Acuan.</strong> Rekap ini mengacu pada
          Pasal 6 Peraturan BGN No. 1/2026 tentang pendataan sisa pangan:
          berat per kategori pangan dalam kilogram, keterangan bahan atau menu,
          dan daya terima penerima pada skala 1–5. Pasal 6 tidak menetapkan
          format laporan khusus, jadi dokumen ini adalah rekap data pendukung.
          Berat sisa dihitung dari persen sisa per sekat dikali gramasi porsi;
          pada pratinjau ini persen sisa berasal dari simulasi.
        </footer>
      </article>
    </>
  );
}
