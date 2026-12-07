import type { ScanResult } from "./scam-rules";

export const CHECK_URL = "https://tradition-believe-hear-remark.trycloudflare.com/check";

export async function checkMessage(text: string): Promise<Omit<ScanResult, "id" | "at">> {
  let response: Response;
  try {
    response = await fetch(CHECK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ message: text }).toString(),
      signal: AbortSignal.timeout(30000),
    });
  } catch {
    throw new Error("Unable to reach the Java backend. Check that it is running and allows requests from this app (CORS), then try again.");
  }
  if (!response.ok) throw new Error(`The Java backend could not check this message (HTTP ${response.status}). Please try again.`);

  let data: unknown;
  try { data = await response.json(); } catch {
    throw new Error("The Java backend returned an invalid response. Please try again.");
  }
  if (typeof data !== "object" || data === null) throw new Error("The Java backend returned an invalid response.");
  const result = data as Record<string, unknown>;
  const score = result["score"];
  const verdict = result["verdict"];
  const reasons = result["reasons"];
  if (typeof score === "number" && score < 0 && typeof verdict === "string") throw new Error(verdict);
  if (typeof score !== "number" || !Number.isFinite(score) || score < 0 || score > 100 ||
      typeof verdict !== "string" || !Array.isArray(reasons) || !reasons.every((reason: unknown) => typeof reason === "string")) {
    throw new Error("The Java backend returned an invalid response.");
  }
  return {
    text, score, verdict,
    level: score >= 60 ? "High" : score >= 30 ? "Medium" : "Low",
    triggered: reasons.map((why: string, index: number) => ({ id: `backend-${index + 1}`, label: `Warning sign ${index + 1}`, why })),
  };
}