import { afterEach, describe, expect, it, vi } from "vitest";
import { checkMessage, CHECK_URL } from "../lib/scam-api";

afterEach(() => vi.unstubAllGlobals());

describe("Java backend checks", () => {
  it("posts the verbatim message as a form parameter to the requested endpoint", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ score: 55, verdict: "SUSPICIOUS", reasons: ["Backend reason"] })));
    vi.stubGlobal("fetch", fetchMock);
    const text = "  OTP & TAC=123 + café\nurgent  ";
    const result = await checkMessage(text);
    expect(CHECK_URL).toBe("https://tradition-believe-hear-remark.trycloudflare.com/check");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(CHECK_URL, expect.objectContaining({
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ message: text }).toString(),
    }));
    expect(result).toEqual({ text, score: 55, verdict: "SUSPICIOUS", level: "Medium", triggered: [{ id: "backend-1", label: "Warning sign 1", why: "Backend reason" }] });
  });

  it("uses the backend score rather than local scam rules", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ score: 0, verdict: "Server verdict", reasons: [] }))));
    expect(await checkMessage("URGENT send OTP bit.ly/scam")).toMatchObject({ score: 0, verdict: "Server verdict", triggered: [] });
  });

  it("surfaces Java validation errors without saving a scan", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ score: -1, verdict: "Message is too long", reasons: [] }))));
    await expect(checkMessage("message")).rejects.toThrow("Message is too long");
  });

  it("does not fall back to local checking when the network is blocked", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(checkMessage("OTP")).rejects.toThrow("allows requests from this app (CORS)");
  });

  it.each([
    { score: 101, verdict: "invalid", reasons: [] },
    { score: 20, verdict: "invalid", reasons: [42] },
    { score: "20", verdict: "invalid", reasons: [] },
  ])("rejects invalid response data: %j", async (data) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(data))));
    await expect(checkMessage("message")).rejects.toThrow("invalid response");
  });

  it("handles HTTP failure", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("Unavailable", { status: 503 })));
    await expect(checkMessage("message")).rejects.toThrow("HTTP 503");
  });

  it("handles a tunnel returning HTML instead of JSON", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html>Not available</html>")));
    await expect(checkMessage("message")).rejects.toThrow("invalid response");
  });
});