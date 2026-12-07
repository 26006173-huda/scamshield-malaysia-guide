import type { ScanResult } from "./scam-rules";

export const HISTORY_KEY = "scam-history";
export const HISTORY_LIMIT = 10;

function isScan(value: unknown): value is ScanResult {
  if (typeof value !== "object" || value === null) return false;
  const r = value as Record<string, unknown>;
  return typeof r["id"] === "string" && typeof r["text"] === "string" &&
    typeof r["score"] === "number" && Number.isFinite(r["score"]) && r["score"] >= 0 && r["score"] <= 100 &&
    typeof r["at"] === "number" && Number.isFinite(r["at"]) &&
    (r["level"] === "Low" || r["level"] === "Medium" || r["level"] === "High") &&
    (r["verdict"] === undefined || typeof r["verdict"] === "string") &&
    Array.isArray(r["triggered"]) && r["triggered"].every((t: unknown) => {
      if (typeof t !== "object" || t === null) return false;
      const item = t as Record<string, unknown>;
      return typeof item["id"] === "string" && typeof item["label"] === "string" && typeof item["why"] === "string";
    });
}

export function readHistory(storage: Pick<Storage, "getItem">): ScanResult[] {
  try {
    const data: unknown = JSON.parse(storage.getItem(HISTORY_KEY) ?? "[]");
    return Array.isArray(data) ? data.filter(isScan).slice(0, HISTORY_LIMIT) : [];
  } catch { return []; }
}

export function writeHistory(storage: Pick<Storage, "setItem">, history: ScanResult[]): void {
  try { storage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, HISTORY_LIMIT))); } catch { /* Storage can be disabled. */ }
}

export function addScan(history: ScanResult[], scan: ScanResult): ScanResult[] {
  return [scan, ...history].slice(0, HISTORY_LIMIT);
}