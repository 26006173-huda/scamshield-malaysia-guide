// Change this to point the app at a different Java REST backend.
export const API_BASE_URL = "https://mark-heather-reed-prisoner.trycloudflare.com";

/** Fetches GET /api/hello; accepts JSON { message } or plain text. */
export async function fetchHello(): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/api/hello`, { signal: AbortSignal.timeout(15000) });
  } catch {
    throw new Error("Couldn't reach the Java backend. Check it is running and allows requests from this app.");
  }
  if (!res.ok) throw new Error(`The Java backend responded with an error (HTTP ${res.status}).`);
  const body = (await res.text()).trim();
  try {
    const data: unknown = JSON.parse(body);
    if (data && typeof data === "object" && typeof (data as Record<string, unknown>)["message"] === "string") {
      return (data as Record<string, string>)["message"] ?? "";
    }
    if (typeof data === "string") return data;
  } catch { /* plain text */ }
  if (!body || body.startsWith("<")) throw new Error("The Java backend returned an unexpected response.");
  return body;
}
