import type { Acceptance, Confidence, Scan, ScanItem } from "@/lib/data";

export type { Acceptance, Confidence, Scan, ScanItem };

/** Everything the panel needs to render dashboards, history and recaps. */
export type Snapshot = { scans: Scan[]; acceptance: Acceptance[] };

export type AnalyzeRequest = {
  /** Tray photo as a JPEG data URL; absent in demo mode without a photo. */
  photo?: string;
  schoolId: string;
  date: string;
  /** Dish ids served that day, in tray order. */
  menu: string[];
};

export type AnalyzeResult = {
  items: ScanItem[];
  confidence: Confidence;
  isOmpreng?: boolean;
  trayDetected?: boolean;
  warning?: string;
  notes?: string;
};

/**
 * Seam between the UI and wherever data lives. The UI only talks to this
 * interface; `demo-source` keeps everything in the browser, `http-source`
 * talks to the backend described in docs/api-contract.md.
 */
export interface DataSource {
  readonly kind: "demo" | "http";
  load(): Promise<Snapshot>;
  /** Returns the saved scan; the backend may assign its own id. */
  saveScan(scan: Scan): Promise<Scan>;
  saveAcceptance(rows: Acceptance[]): Promise<void>;
  analyze(req: AnalyzeRequest): Promise<AnalyzeResult>;
  /** Only the demo source can wipe data. */
  reset?(): Promise<void>;
}
