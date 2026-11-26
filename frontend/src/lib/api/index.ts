import type { DataSource } from "./contract";
import { demoSource } from "./demo-source";
import { createHttpSource } from "./http-source";

export * from "./contract";
export { ApiError } from "./client";

/**
 * `NEXT_PUBLIC_API_URL` set at build time -> backend; otherwise the
 * in-browser demo. Inlined by Next, so changing it needs a rebuild.
 */
const apiUrl = process.env.NEXT_PUBLIC_API_URL;
export const dataSource: DataSource = apiUrl
  ? createHttpSource(apiUrl)
  : demoSource;
