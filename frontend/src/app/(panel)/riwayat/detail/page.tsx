"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { useStore } from "@/lib/store";
import { fmtDate, fmtTime, school } from "@/lib/data";
import { ResultView } from "@/components/ResultView";

export default function Page() {
  return (
    <Suspense>
      <Detail />
    </Suspense>
  );
}

function Detail() {
  const id = useSearchParams().get("id");
  const { scans, ready } = useStore();
  const s = scans.find((x) => x.id === id);

  return (
    <>
      <Link
        href="/riwayat/"
        className="mb-2 inline-flex min-h-[32px] items-center gap-1 text-[14px] font-semibold text-ink-2 hover:text-ink"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden /> Riwayat
      </Link>
      {!s ? (
        ready && (
          <div className="panel mt-3 px-6 py-12 text-center">
            <p className="text-lg font-bold">Scan tidak ditemukan</p>
            <p className="mt-1 text-ink-2">
              Mungkin data demo sudah diatur ulang. Kembali ke riwayat untuk
              memilih scan lain.
            </p>
          </div>
        )
      ) : (
        <>
          <h1 className="text-[26px] font-extrabold leading-tight md:text-[30px]">
            {school(s.schoolId).name}
          </h1>
          <p className="num mb-6 mt-1 text-[15px] text-ink-2">
            {fmtDate(s.date, {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
            , pukul {fmtTime(s.at)} WITA
            {s.corrected && (
              <span className="ml-2 font-semibold text-info">
                Dikoreksi manual
              </span>
            )}
          </p>
          <ResultView
            items={s.items}
            photo={s.photo}
            confidence={s.confidence}
            seed={3}
          />
        </>
      )}
    </>
  );
}
