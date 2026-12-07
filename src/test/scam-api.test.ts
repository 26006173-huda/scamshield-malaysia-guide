import { afterEach, describe, expect, it, vi } from "vitest";
import { checkMessage } from "../lib/scam-api";

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe("backend message checking", () => {
  it("sends a message to the configured backend and uses its result", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://87a443f6a2e336.app.lhr.life");
    const request = vi.fn().mockResolvedValue(new Response(JSON.stringify({ score: 75, verdict: "HIGH RISK", reasons: ["Asks for an OTP"] })));
    vi.stubGlobal("fetch", request);
    const result = await checkMessage("Send your OTP");
    expect(request.mock.calls[0]?.[0]).toBe("https://87a443f6a2e336.app.lhr.life/check");
    const options = request.mock.calls[0]?.[1] as RequestInit | undefined;
    expect(options?.method).toBe("POST");
    expect(options?.body?.toString()).toBe("message=Send+your+OTP");
    expect(result.score).toBe(75);
    expect(result.level).toBe("High");
    expect(result.triggered[0]?.why).toBe("Asks for an OTP");
  });

  it.each([[29, "Low"], [30, "Medium"], [59, "Medium"], [60, "High"]])("uses the backend's risk bands at %s", async (score, level) => {
    vi.stubEnv("VITE_API_BASE_URL", "https://87a443f6a2e336.app.lhr.life");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ score, verdict: "Result", reasons: [] }))));
    expect((await checkMessage("example")).level).toBe(level);
  });

  it("reports network errors rather than fabricating a local scan", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://87a443f6a2e336.app.lhr.life");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(checkMessage("example")).rejects.toThrow("may not allow requests");
  });

  it("rejects invalid results", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://87a443f6a2e336.app.lhr.life");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ score: 200, verdict: "Result", reasons: [] }))));
    await expect(checkMessage("example")).rejects.toThrow("invalid result");
  });
});