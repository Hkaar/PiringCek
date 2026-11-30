"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { fmtDate, fmtTime, school, type Scan } from "@/lib/data";
import { PageHead } from "@/components/ui";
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
  const [remoteScan, setRemoteScan] = useState<Scan | null>(null);
  const [loadingRemote, setLoadingRemote] = useState(false);

  const s = scans.find((x) => x.id === id) || remoteScan;

  useEffect(() => {
    if (id && !scans.find((x) => x.id === id)) {
      setLoadingRemote(true);
      fetch(`/api/scans?id=${encodeURIComponent(id)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && data.id) setRemoteScan(data);
        })
        .catch((err) => console.warn("Gagal mengambil scan dari server:", err))
        .finally(() => setLoadingRemote(false));
    }
  }, [id, scans]);

  const back = { href: "/riwayat/", label: "Riwayat" };

  return (
    <>
      {loadingRemote && !s ? (
        <>
          <PageHead title="Detail scan" back={back} />
          <p
            role="status"
            className="panel mt-3 flex items-center justify-center gap-2 py-16 text-ink-2"
          >
            <Loader2 className="h-5 w-5 text-brand motion-safe:animate-spin" />
            Memuat data scan…
          </p>
        </>
      ) : !s ? (
        <>
          <PageHead title="Scan tidak ditemukan" back={back} />
          {ready && (
            <div className="panel mt-3 px-6 py-12 text-center">
              <p className="mt-1 text-ink-2">
                Mungkin data demo sudah diatur ulang. Kembali ke riwayat untuk
                memilih scan lain.
              </p>
            </div>
          )}
        </>
      ) : (
        <>
          <PageHead
            title={school(s.schoolId).name}
            back={back}
            desc={
              <span className="num">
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
              </span>
            }
          />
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
