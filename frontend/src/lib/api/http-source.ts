import { createClient } from "./client";
import type {
  Acceptance,
  AnalyzeRequest,
  AnalyzeResult,
  DataSource,
  Scan,
} from "./contract";

function dataUrlToBlob(dataUrl: string): Blob {
  try {
    const parts = dataUrl.split(",");
    const mime = parts[0].match(/:(.*?);/)?.[1] || "image/jpeg";
    const binary = atob(parts[1]);
    const array = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      array[i] = binary.charCodeAt(i);
    }
    return new Blob([array], { type: mime });
  } catch {
    return new Blob([], { type: "image/jpeg" });
  }
}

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
        const blob = req.photo.startsWith("data:")
          ? dataUrlToBlob(req.photo)
          : await (await fetch(req.photo)).blob();
        form.set("photo", blob, "tray.jpg");
      }
      return http.post<AnalyzeResult>("/analyze", form);
    },
  };
}
