"use client";

import { useEffect, useState } from "react";
import { Check, Info } from "lucide-react";
import {
  DISHES,
  SLOT_LABEL,
  SLOT_ORDER,
  TODAY,
  fmt,
  menuFor,
} from "@/lib/data";
import { useStore } from "@/lib/store";
import { PageHead } from "@/components/ui";

export default function MenuPage() {
  const { reset } = useStore();
  const [gram, setGram] = useState<Record<string, number>>(
    Object.fromEntries(DISHES.map((d) => [d.id, d.gram])),
  );
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("piringcek:gramasi-preview") || "null",
      );
      if (saved && typeof saved === "object")
        setGram((g) =>
          Object.fromEntries(
            Object.entries(g).map(([id, value]) => [
              id,
              Number.isFinite(saved[id]) && saved[id] >= 1 && saved[id] <= 500
                ? saved[id]
                : value,
            ]),
          ),
        );
    } catch {}
  }, []);
  const [saved, setSaved] = useState(false);
  const [cleared, setCleared] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const today = new Set(menuFor(TODAY));

  return (
    <>
      <PageHead
        title="Menu & gramasi"
        desc="Gramasi per porsi menjadi dasar konversi persen sisa ke gram dan kilogram."
      />

      <div className="mb-5 flex items-start gap-3 rounded-lg border border-line bg-info-soft/60 px-4 py-3.5 text-[14px] text-ink-2">
        <Info
          className="mt-0.5 h-[18px] w-[18px] shrink-0 text-info"
          aria-hidden
        />
        <p>
          Nilai gizi per 100 g di bawah hanyalah contoh. Untuk pemakaian nyata,
          isi dari Tabel Komposisi Pangan Indonesia (TKPI). Pengaturan ini
          tersimpan di perangkat Anda saja, dan pada demo ini gramasi belum
          dipakai untuk menghitung hasil scan.
        </p>
      </div>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const invalid = DISHES.find(
            (d) =>
              !Number.isFinite(gram[d.id]) ||
              gram[d.id] < 1 ||
              gram[d.id] > 500,
          );
          if (invalid) {
            setError(`Isi gramasi ${invalid.name} antara 1 dan 500 gram.`);
            document.getElementById(`g-${invalid.id}`)?.focus();
            return;
          }
          try {
            localStorage.setItem(
              "piringcek:gramasi-preview",
              JSON.stringify(gram),
            );
          } catch {
            setError(
              "Pengaturan belum tersimpan. Penyimpanan perangkat tidak tersedia.",
            );
            return;
          }
          setError(null);
          setSaved(true);
          setTimeout(() => setSaved(false), 2500);
        }}
        className="space-y-6"
      >
        {error && (
          <p
            id="gramasi-error"
            role="alert"
            className="rounded-md bg-high-soft p-3 text-high"
          >
            {error}
          </p>
        )}
        {SLOT_ORDER.map((slot) => (
          <section key={slot} className="panel overflow-hidden">
            <h2 className="border-b border-line px-5 py-3 text-[15px] font-bold">
              {SLOT_LABEL[slot]}
            </h2>
            <div
              className="overflow-x-auto"
              tabIndex={0}
              role="region"
              aria-label={`Tabel ${SLOT_LABEL[slot]}`}
            >
              <table className="w-full min-w-[560px] text-left text-[14.5px]">
                <thead>
                  <tr className="text-[12.5px] font-semibold text-ink-3">
                    <th scope="col" className="px-5 pb-1 pt-3">
                      Menu
                    </th>
                    <th scope="col" className="px-3 pb-1 pt-3">
                      Gramasi per porsi
                    </th>
                    <th scope="col" className="px-3 pb-1 pt-3 text-right">
                      Energi /100 g
                    </th>
                    <th scope="col" className="px-5 pb-1 pt-3 text-right">
                      Protein /100 g
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {DISHES.filter((d) => d.slot === slot).map((d) => (
                    <tr key={d.id} className="border-t border-line/60">
                      <th scope="row" className="px-5 py-2.5 font-semibold">
                        {d.name}
                        {today.has(d.id) && (
                          <span className="ml-2 rounded-full bg-brand-soft px-2 py-0.5 text-[11.5px] font-bold text-brand">
                            Hari ini
                          </span>
                        )}
                      </th>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <label htmlFor={`g-${d.id}`} className="sr-only">
                            Gramasi {d.name} dalam gram
                          </label>
                          <input
                            id={`g-${d.id}`}
                            aria-invalid={
                              !!error &&
                              (!Number.isFinite(gram[d.id]) ||
                                gram[d.id] < 1 ||
                                gram[d.id] > 500)
                            }
                            aria-describedby={
                              error ? "gramasi-error" : undefined
                            }
                            type="number"
                            inputMode="numeric"
                            min={1}
                            max={500}
                            value={gram[d.id]}
                            onChange={(e) =>
                              setGram((g) => ({
                                ...g,
                                [d.id]: Number(e.target.value),
                              }))
                            }
                            className="field num w-24 text-right"
                          />
                          <span className="text-ink-3">
                            g{d.portion ? `, ${d.portion}` : ""}
                          </span>
                        </div>
                      </td>
                      <td className="num px-3 py-2.5 text-right">
                        {fmt(d.kkal)} kkal
                      </td>
                      <td className="num px-5 py-2.5 text-right">
                        {fmt(d.protein, 1)} g
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="btn btn-primary">
            {saved ? (
              <>
                <Check className="h-[18px] w-[18px]" aria-hidden /> Gramasi
                disimpan
              </>
            ) : (
              "Simpan gramasi"
            )}
          </button>
          {!reset ? null : confirming ? (
            <div
              role="group"
              aria-label="Konfirmasi atur ulang"
              className="flex flex-wrap items-center gap-2 rounded-md border border-high/40 bg-high-soft px-3 py-2"
            >
              <span className="text-[14px] font-semibold text-high">
                Hapus semua scan dan jawaban siswa yang Anda tambahkan di demo?
              </span>
              <button
                type="button"
                className="btn min-h-[40px] bg-high px-3 text-white dark:text-bg"
                onClick={() => {
                  void reset();
                  setConfirming(false);
                  setCleared(true);
                  setTimeout(() => setCleared(false), 2500);
                }}
              >
                Hapus data demo
              </button>
              <button
                type="button"
                className="btn btn-ghost min-h-[40px] px-3"
                onClick={() => setConfirming(false)}
              >
                Batal
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-ghost text-ink-2"
              onClick={() => setConfirming(true)}
            >
              {cleared
                ? "Data demo sudah diatur ulang"
                : "Atur ulang data demo"}
            </button>
          )}
          <span role="status" className="sr-only">
            {saved
              ? "Gramasi disimpan"
              : cleared
                ? "Data demo diatur ulang"
                : ""}
          </span>
        </div>
      </form>
    </>
  );
}
