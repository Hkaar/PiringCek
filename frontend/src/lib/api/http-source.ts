import { createClient } from "./client";
import type {
  Acceptance,
  AnalyzeRequest,
  AnalyzeResult,
  DataSource,
  Scan,
} from "./contract";

/** Backend-backed source; endpoints are specified in docs/api-contract.md. */
export function createHttpSource(baseUrl: string): DataSource {
  const http = createClient(baseUrl);

  return {
    kind: "http",

    async load() {
      const [scans, acceptance] = await Promise.all([
        http.get<Scan[]>("/scans"),
        http.get<Acceptance[]>("/acceptance"),
      ]);
      return { scans, acceptance };
    },

    saveScan: (scan) => http.post<Scan>("/scans", scan),

    async saveAcceptance(rows) {
      await http.post<void>("/acceptance", rows);
    },

    async analyze(req: AnalyzeRequest) {
      const form = new FormData();
      form.set("schoolId", req.schoolId);
      form.set("date", req.date);
      form.set("menu", JSON.stringify(req.menu));
      if (req.photo) {
        const blob = await (await fetch(req.photo)).blob();
        form.set("photo", blob, "tray.jpg");
      }
      return http.post<AnalyzeResult>("/analyze", form);
    },
  };
}
