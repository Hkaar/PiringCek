"use client";

import { useMemo, useState } from "react";
import ExcelJS from "exceljs";
import { FileDown, Printer, Scale } from "lucide-react";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { lastDays, recap } from "@/lib/agg";
import { SCHOOLS, SPPG, fmt, fmtDate, school } from "@/lib/data";
import { PageHead } from "@/components/ui";

const PERIODS = [
  { id: 1, label: "Harian" },
  { id: 6, label: "Mingguan" },
  { id: 26, label: "Bulanan" },
];

export default function Rekap() {
  const { user } = useAuth();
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

  const activeSppg = user?.sppgName || SPPG;

  const exportXlsx = async () => {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = "PiringCek MBG";
    workbook.created = new Date();

    const sheet = workbook.addWorksheet("Rekap Sisa Pangan MBG", {
      views: [{ showGridLines: true }],
    });

    // 1. Lebar Kolom
    sheet.columns = [
      { key: "no", width: 8 },
      { key: "date", width: 16 },
      { key: "category", width: 22 },
      { key: "menu", width: 34 },
      { key: "kg", width: 22 },
      { key: "trays", width: 18 },
      { key: "score", width: 32 },
    ];

    // Palet Warna Resmi MBG / PiringCek (Emerald Brand)
    const brandPrimary = "166534"; // Hijau tua formal (Emerald 800)
    const brandAccent = "22C55E";  // Hijau segar (Emerald 500)
    const brandSoft = "F0FDF4";    // Latar hijau lembut (Emerald 50)
    const grayHeader = "E2E8F0";   // Garis & border
    const textDark = "0F172A";     // Slate 900

    const borderThin: Partial<ExcelJS.Borders> = {
      top: { style: "thin", color: { argb: "CBD5E1" } },
      left: { style: "thin", color: { argb: "CBD5E1" } },
      bottom: { style: "thin", color: { argb: "CBD5E1" } },
      right: { style: "thin", color: { argb: "CBD5E1" } },
    };

    const borderTotal: Partial<ExcelJS.Borders> = {
      top: { style: "thin", color: { argb: "0F172A" } },
      left: { style: "thin", color: { argb: "CBD5E1" } },
      bottom: { style: "double", color: { argb: "0F172A" } }, // Garis ganda khas baris total akuntansi
      right: { style: "thin", color: { argb: "CBD5E1" } },
    };

    // 2. Judul Utama (Kop Laporan)
    sheet.mergeCells("A1:G1");
    const titleCell = sheet.getCell("A1");
    titleCell.value = "LAPORAN REKAPITULASI SISA PANGAN MAKAN BERGIZI GRATIS (MBG)";
    titleCell.font = { name: "Segoe UI", size: 14, bold: true, color: { argb: "FFFFFF" } };
    titleCell.alignment = { horizontal: "center", vertical: "middle" };
    titleCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: brandPrimary } };
    sheet.getRow(1).height = 32;

    sheet.mergeCells("A2:G2");
    const subTitleCell = sheet.getCell("A2");
    subTitleCell.value = "Rujukan Regulasi: Peraturan Badan Gizi Nasional (BGN) No. 1/2026 Pasal 6";
    subTitleCell.font = { name: "Segoe UI", size: 10, italic: true, color: { argb: "FFFFFF" } };
    subTitleCell.alignment = { horizontal: "center", vertical: "middle" };
    subTitleCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "15803D" } };
    sheet.getRow(2).height = 20;

    // 3. Metadata Informasi Laporan
    sheet.addRow([]);
    const metaRows = [
      ["Satuan Pelayanan (SPPG)", `: ${activeSppg}`],
      ["Cakupan Wilayah / Sekolah", `: ${scope}`],
      ["Rentang Waktu Evaluasi", `: ${range}`],
      ["Waktu Pengunduhan Data", `: ${new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} WIB`],
    ];

    metaRows.forEach((r) => {
      const row = sheet.addRow(r);
      row.font = { name: "Segoe UI", size: 10 };
      row.getCell(1).font = { bold: true, color: { argb: "334155" } };
    });

    sheet.addRow([]); // Baris spasi kosong

    // 4. Header Tabel Data (Baris 9)
    const headerRow = sheet.addRow([
      "No.",
      "Tanggal Layanan",
      "Kategori Pangan",
      "Komponen Menu",
      "Total Berat Sisa (kg)",
      "Sampel Ompreng",
      "Skor Daya Terima (1-5)",
    ]);
    headerRow.height = 28;

    headerRow.eachCell((cell, colNumber) => {
      cell.font = { name: "Segoe UI", size: 10.5, bold: true, color: { argb: "FFFFFF" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: brandPrimary } };
      cell.alignment = {
        horizontal: colNumber === 1 ? "center" : colNumber >= 5 ? "right" : "left",
        vertical: "middle",
      };
      cell.border = borderThin;
    });

    // 5. Baris Data Rekap
    const startDataRow = 10;
    rows.forEach((r, idx) => {
      const dataRow = sheet.addRow([
        idx + 1,
        r.date,
        r.category,
        r.menu,
        Number(r.kg.toFixed(3)),
        r.trays,
        r.acceptance > 0 ? Number(r.acceptance.toFixed(2)) : null,
      ]);
      dataRow.height = 22;

      // Selang-seling warna latar (zebra-striping) agar mudah dibaca
      const isEven = idx % 2 === 1;
      const rowBgColor = isEven ? brandSoft : "FFFFFF";

      dataRow.eachCell((cell, colNumber) => {
        cell.font = { name: "Segoe UI", size: 10 };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: rowBgColor } };
        cell.border = borderThin;

        if (colNumber === 1 || colNumber === 2) {
          cell.alignment = { horizontal: "center", vertical: "middle" };
        } else if (colNumber === 5) {
          cell.alignment = { horizontal: "right", vertical: "middle" };
          cell.numFmt = "#,##0.000";
        } else if (colNumber === 6) {
          cell.alignment = { horizontal: "right", vertical: "middle" };
          cell.numFmt = "#,##0";
        } else if (colNumber === 7) {
          cell.alignment = { horizontal: "right", vertical: "middle" };
          cell.numFmt = "0.00";
        } else {
          cell.alignment = { horizontal: "left", vertical: "middle" };
        }
      });
    });

    const endDataRow = startDataRow + rows.length - 1;
    const totalRowIndex = endDataRow + 1;

    // 6. Baris TOTAL dengan Rumus SUM Resmi Excel
    if (rows.length > 0) {
      sheet.mergeCells(`A${totalRowIndex}:D${totalRowIndex}`);
      const totalLabelCell = sheet.getCell(`A${totalRowIndex}`);
      totalLabelCell.value = "TOTAL KESELURUHAN";

      // Set Rumus SUM Excel Dinamis
      const sumKgCell = sheet.getCell(`E${totalRowIndex}`);
      sumKgCell.value = {
        formula: `SUM(E${startDataRow}:E${endDataRow})`,
        result: Number(total.toFixed(3)),
      };

      const sumTraysCell = sheet.getCell(`F${totalRowIndex}`);
      sumTraysCell.value = {
        formula: `SUM(F${startDataRow}:F${endDataRow})`,
        result: rows.reduce((s, r) => s + r.trays, 0),
      };

      const emptyScoreCell = sheet.getCell(`G${totalRowIndex}`);
      emptyScoreCell.value = "";

      const totalRow = sheet.getRow(totalRowIndex);
      totalRow.height = 26;

      totalRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
        cell.font = { name: "Segoe UI", size: 11, bold: true, color: { argb: "0F172A" } };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "DCFCE7" } }; // Soft Emerald Green
        cell.border = borderTotal;

        if (colNumber <= 4) {
          cell.alignment = { horizontal: "center", vertical: "middle" };
        } else if (colNumber === 5) {
          cell.alignment = { horizontal: "right", vertical: "middle" };
          cell.numFmt = "#,##0.000";
        } else if (colNumber === 6) {
          cell.alignment = { horizontal: "right", vertical: "middle" };
          cell.numFmt = "#,##0";
        }
      });
    }

    // 7. Simpan dan Unduh Berkas Excel (.xlsx) di Browser
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const startD = days[0] ?? "awal";
    const endD = days[days.length - 1] ?? "akhir";
    a.download = `Laporan-Sisa-Pangan-MBG_${startD}_${endD}.xlsx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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
          <button onClick={() => window.print()} className="btn btn-outline">
            <Printer className="h-[18px] w-[18px]" aria-hidden /> Unduh PDF
          </button>
          <button onClick={exportXlsx} className="btn btn-primary">
            <FileDown className="h-[18px] w-[18px]" aria-hidden /> Unduh Excel (.xlsx)
          </button>
          <button
            onClick={csv}
            className="btn btn-ghost text-[13px] text-ink-3 hover:text-ink"
            title="Unduh format teks CSV"
          >
            Format .csv
          </button>
        </PageHead>

        <div className="mb-6 flex flex-wrap items-end gap-3">
          <div
            role="group"
            aria-label="Periode"
            className="inline-flex rounded-md border border-line bg-panel p-1"
          >
            {PERIODS.map((p) => (
              <button
                key={p.id}
                onClick={() => setPeriod(p.id)}
                aria-pressed={period === p.id}
                className={`min-h-[38px] rounded-[7px] px-4 text-[14px] font-semibold transition-colors ${period === p.id ? "bg-ink text-bg" : "text-ink-2 hover:text-ink"}`}
              >
                {p.label}
              </button>
            ))}
          </div>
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
            <dl className="num grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 text-[13.5px]">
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
                <div className="text-[12.5px] font-semibold text-ink-2">
                  {c}
                </div>
                <div className="num text-[18px] font-bold">{fmt(kg, 2)} kg</div>
                <div className="mt-1.5 h-1.5 rounded-full bg-sunken">
                  <div
                    className="h-full rounded-full bg-ink-3"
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
              <tr className="border-b border-line bg-sunken/60 text-[12.5px] font-semibold text-ink-2">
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
                    <td className="num whitespace-nowrap px-5 py-2.5 align-top font-semibold md:pl-7">
                      {first
                        ? fmtDate(r.date, {
                            weekday: "short",
                            day: "numeric",
                            month: "short",
                          })
                        : ""}
                    </td>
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

        <footer className="border-t border-line bg-info-soft/60 px-5 py-4 text-[13.5px] leading-relaxed text-ink-2 md:px-7">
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
