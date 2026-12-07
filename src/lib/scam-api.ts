import type { ScanResult } from "./scam-rules";

export type BackendScanResult = ScanResult & { verdict?: string };

export async function checkMessage(text: string): Promise<Omit<BackendScanResult, "id" | "at">> {
  const baseUrl = import.meta.env["VITE_API_BASE_URL"];
  if (!baseUrl) throw new Error("The checker’s backend address is not configured.");

  let response: Response;
  try {
    response = await fetch(`${baseUrl.replace(/\/+$/, "")}/check`, {
      method: "POST",
      body: new URLSearchParams({ message: text }),
      signal: AbortSignal.timeout(30000),
    });
  } catch {
    throw new Error("Unable to reach the checker. The backend may be unavailable or may not allow requests from this app. Please try again later.");
  }
  if (!response.ok) throw new Error(`The checker could not complete your scan (${response.status}). Please try again.`);

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new Error("The checker returned an unreadable result. Please try again.");
  }
  if (typeof data !== "object" || data === null) throw new Error("The checker returned an invalid result.");
  const payload = data as Record<string, unknown>;
  const score = payload["score"];
  const verdict = payload["verdict"];
  const reasons = payload["reasons"];
  if (typeof score === "number" && score < 0) {
    throw new Error(typeof verdict === "string" ? verdict : "The checker could not analyse this message.");
  }
  if (typeof score !== "number" || !Number.isFinite(score) || score < 0 || score > 100 ||
      typeof verdict !== "string" || !Array.isArray(reasons) || !reasons.every((reason): reason is string => typeof reason === "string")) {
    throw new Error("The checker returned an invalid result.");
  }
  return {
    text,
    score,
    level: score >= 60 ? "High" : score >= 30 ? "Medium" : "Low",
    verdict,
    triggered: reasons.map((why, index) => ({ id: `backend-${index}`, label: `Warning sign ${index + 1}`, why })),
  };
}