import { env } from "$env/dynamic/private";

/**
 * Build an absolute API URL while preserving any base path configured in API_BASE_URL.
 */
export function apiUrl(path: string): string {
  const base = env.API_BASE_URL;
  if (!base) {
    throw new Error("API_BASE_URL is not configured.");
  }

  const target = new URL(base);
  const basePath =
    target.pathname === "/" ? "" : target.pathname.replace(/\/$/, "");
  const suffix = path.startsWith("/") ? path : `/${path}`;

  target.pathname = `${basePath}${suffix}`;
  return target.toString();
}
