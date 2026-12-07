import { afterEach, describe, expect, it } from "vitest";
import { addScan, HISTORY_KEY, readHistory, writeHistory } from "../lib/scan-history";
import type { ScanResult } from "../lib/scam-rules";

const scan = (id: string): ScanResult => ({ id, text: `Message ${id}`, score: 0, level: "Low", triggered: [], at: 1000 });
afterEach(() => localStorage.clear());

describe("local scan history", () => {
  it("keeps the newest 10 entries", () => {
    const previous = Array.from({ length: 10 }, (_, i) => scan(String(i)));
    const next = addScan(previous, scan("new"));
    expect(next).toHaveLength(10);
    expect(next[0]?.id).toBe("new");
    expect(next.at(-1)?.id).toBe("8");
  });
  it("persists and restores existing scans without needing a verdict", () => {
    writeHistory(localStorage, [scan("saved")]);
    expect(readHistory(localStorage)).toEqual([scan("saved")]);
  });
  it("clears saved history", () => {
    writeHistory(localStorage, [scan("saved")]);
    writeHistory(localStorage, []);
    expect(readHistory(localStorage)).toEqual([]);
  });
  it("ignores invalid stored entries", () => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify([null, { id: "bad" }, scan("valid")]));
    expect(readHistory(localStorage)).toEqual([scan("valid")]);
  });
  it("handles corrupt history and unavailable storage", () => {
    localStorage.setItem(HISTORY_KEY, "not json");
    expect(readHistory(localStorage)).toEqual([]);
    expect(readHistory({ getItem: () => { throw new Error("disabled"); } })).toEqual([]);
    expect(() => writeHistory({ setItem: () => { throw new Error("disabled"); } }, [scan("saved")])).not.toThrow();
  });
});