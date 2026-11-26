"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { dataSource, type Acceptance, type DataSource, type Scan } from "./api";
import { SEED_ACCEPTANCE, SEED_SCANS } from "./data";

type Store = {
  scans: Scan[];
  acceptance: Acceptance[];
  /** Saves through the data source and returns the stored scan. Rejects on failure. */
  addScan: (s: Scan) => Promise<Scan>;
  addAcceptance: (a: Acceptance[]) => Promise<void>;
  analyze: DataSource["analyze"];
  /** Present only when the source can wipe its data (demo mode). */
  reset?: () => Promise<void>;
  /** True once the first load settled, successfully or not. */
  ready: boolean;
  /** True when data comes from a backend rather than this browser. */
  remote: boolean;
  /** Message from the last failed load, cleared by a successful `refresh`. */
  error: string | null;
  refresh: () => Promise<void>;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const remote = dataSource.kind === "http";
  // Demo mode renders the seed immediately, so only a backend starts empty.
  const [scans, setScans] = useState<Scan[]>(remote ? [] : SEED_SCANS);
  const [acceptance, setAcceptance] = useState<Acceptance[]>(
    remote ? [] : SEED_ACCEPTANCE,
  );
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const snap = await dataSource.load();
      setScans(snap.scans);
      setAcceptance(snap.acceptance);
      setError(null);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Data tidak dapat dimuat.",
      );
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const addScan = useCallback(async (s: Scan) => {
    const saved = await dataSource.saveScan(s);
    setScans((x) => [...x, saved]);
    return saved;
  }, []);

  const addAcceptance = useCallback(async (a: Acceptance[]) => {
    await dataSource.saveAcceptance(a);
    setAcceptance((x) => [...x, ...a]);
  }, []);

  const reset = useMemo(
    () =>
      dataSource.reset
        ? async () => {
            await dataSource.reset!();
            await refresh();
          }
        : undefined,
    [refresh],
  );

  const value = useMemo<Store>(
    () => ({
      scans,
      acceptance,
      addScan,
      addAcceptance,
      analyze: (req) => dataSource.analyze(req),
      reset,
      ready,
      remote,
      error,
      refresh,
    }),
    [scans, acceptance, addScan, addAcceptance, reset, ready, remote, error, refresh],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore di luar StoreProvider");
  return c;
}
