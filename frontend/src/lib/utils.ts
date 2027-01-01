import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const pct = (n: number) => `${Math.round(n * 100)}%`;
export const pct1 = (n: number) => `${(n * 100).toFixed(1)}%`;
export const fmtHours = (h: number) => `${Number(h.toFixed(1))}h`;

export function safeJsonParse(raw: string): Record<string, unknown> | null {
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export function formatEventPayload(kind: string, payload: string): string {
  const obj = safeJsonParse(payload);
  if (!obj) return payload;
  if (kind === "task_added") return `Added "${obj.title}" (${obj.skill})`;
  if (kind === "task_completed") return `Completed "${obj.title}" (${obj.skill}, ${obj.hours}h)`;
  if (kind === "task_deleted") return `Removed "${obj.title}"`;
  if (kind === "doc_uploaded" || kind === "document_ingested") return `Indexed ${obj.name ?? obj.doc_name ?? "document"}`;
  if (kind === "doc_deleted") return `Removed document ${obj.name ?? obj.id ?? ""}`;
  return Object.entries(obj).map(([k, v]) => `${k}: ${String(v)}`).join(" · ");
}

export function formatRelativeTime(tsSeconds: number): string {
  const diff = Math.max(0, Math.floor(Date.now() / 1000 - tsSeconds));
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}
