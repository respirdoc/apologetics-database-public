import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Prefix a site-root path with Vite's base (needed on GitHub Pages). */
export function assetUrl(path: string): string {
  if (!path || /^(https?:|data:|mailto:)/i.test(path)) return path;
  const base = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "");
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (!base) return normalized;
  if (normalized === base || normalized.startsWith(`${base}/`)) return normalized;
  return `${base}${normalized}`;
}
