"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  SEED_ACCEPTANCE,
  SEED_SCANS,
  type Acceptance,
  type Scan,
} from "./data";

type Store = {
  scans: Scan[];
  acceptance: Acceptance[];
  addScan: (s: Scan) => void;
  addAcceptance: (a: Acceptance[]) => void;
  reset: () => void;
  ready: boolean;
};

const Ctx = createContext<Store | null>(null);
const KEY = "piringcek:demo:v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [mine, setMine] = useState<Scan[]>([]);
  const [acc, setAcc] = useState<Acceptance[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const p = JSON.parse(raw);
        setMine(p.scans ?? []);
        setAcc(p.acceptance ?? []);
      }
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({ scans: mine, acceptance: acc }),
      );
    } catch {
      // kuota penuh: simpan tanpa foto
      try {
        localStorage.setItem(
          KEY,
          JSON.stringify({
            scans: mine.map(({ photo, ...s }) => s),
            acceptance: acc,
          }),
        );
      } catch {}
    }
  }, [mine, acc, ready]);

  const addScan = useCallback((s: Scan) => setMine((m) => [...m, s]), []);
  const addAcceptance = useCallback(
    (a: Acceptance[]) => setAcc((x) => [...x, ...a]),
    [],
  );
  const reset = useCallback(() => {
    setMine([]);
    setAcc([]);
  }, []);

  const value = useMemo<Store>(
    () => ({
      scans: [...SEED_SCANS, ...mine],
      acceptance: [...SEED_ACCEPTANCE, ...acc],
      addScan,
      addAcceptance,
      reset,
      ready,
    }),
    [mine, acc, addScan, addAcceptance, reset, ready],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore di luar StoreProvider");
  return c;
}
