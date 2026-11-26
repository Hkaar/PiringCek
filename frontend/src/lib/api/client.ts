export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function messageOf(res: Response): Promise<string> {
  try {
    const body = await res.json();
    if (typeof body?.message === "string") return body.message;
  } catch {}
  return `Server menjawab dengan kesalahan ${res.status}.`;
}

/** Minimal JSON/multipart client; one instance per backend base URL. */
export function createClient(baseUrl: string, timeoutMs = 15_000) {
  const root = baseUrl.replace(/\/+$/, "");

  async function send<T>(
    method: "GET" | "POST",
    path: string,
    body?: unknown,
  ): Promise<T> {
    const form = body instanceof FormData;
    const hasBody = body !== undefined;
    let res: Response;
    try {
      res = await fetch(root + path, {
        method,
        headers: {
          Accept: "application/json",
          ...(hasBody && !form ? { "Content-Type": "application/json" } : {}),
        },
        body: !hasBody ? undefined : form ? body : JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch {
      throw new ApiError(0, "Tidak dapat terhubung ke server.");
    }
    if (!res.ok) throw new ApiError(res.status, await messageOf(res));
    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  }

  return {
    get: <T>(path: string) => send<T>("GET", path),
    post: <T>(path: string, body?: unknown) => send<T>("POST", path, body),
  };
}
