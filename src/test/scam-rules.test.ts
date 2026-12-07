import { describe, it, expect } from "vitest";
import { analyze, RULES, levelFor, parseRules } from "../lib/scam-rules";

describe("analyze", () => {
  it("flags classic bank OTP scam as High", () => {
    const r = analyze("URGENT: Your Maybank account is suspended. Send your OTP at bit.ly/abc");
    expect(r.level).toBe("High");
  });
  it("treats normal message as Low", () => {
    expect(analyze("Hi, see you at lunch tomorrow?").level).toBe("Low");
  });

  const examples: [number, number, string, string][] = [
    [0, 30, "Congratulations", "congratulation"],
    [1, 20, "URGENT", "urgently"],
    [2, 35, "pay by gift card", "pay by card"],
    [3, 30, "verify your account", "account verification"],
    [4, 25, "https://example.xyz", "https://example.com"],
    [5, 15, "your bank has been", "your bank balance"],
    [6, 30, "send your OTP", "send a message"],
    [7, 20, "dear beneficiary", "dear colleague"],
    [8, 25, "guaranteed return", "possible return"],
    [9, 15, "click this link", "visit the website"],
    [10, 20, "hot girls near you", "people near you"],
    [11, 20, "mom, this is my new number", "mom, this is my old number"],
    [12, 10, "HELLO!!", "hello!!"],
    [13, 15, "500% discount", "50% discount"],
  ];
  it.each(examples)("applies uploaded rule %s with its exact %s points", (index, points, match, nonmatch) => {
    const rule = RULES[index];
    expect(rule?.weight).toBe(points);
    expect(rule?.test(match)).toBe(true);
    expect(rule?.test(nonmatch)).toBe(false);
  });

  it("preserves alternatives outside parentheses in the link regex", () => {
    expect(analyze("bit.ly/abc").score).toBe(30);
    expect(analyze("https://example.xyz").score).toBe(30);
  });
  it("keeps each matching rule's points once per message", () => {
    expect(analyze("OTP OTP OTP").score).toBe(35);
  });
  it("adds the exact 5-point LENGTH bonus at 59 characters", () => {
    const result = analyze("urgent".padEnd(59, " "));
    expect(result.score).toBe(25);
    expect(result.triggered.map((r) => r.id)).toContain("rule-15");
  });
  it("does not add the LENGTH bonus at 60 characters", () => {
    const result = analyze("urgent".padEnd(60, " "));
    expect(result.score).toBe(20);
    expect(result.triggered.map((r) => r.id)).not.toContain("rule-15");
  });
  it("never adds the LENGTH bonus to harmless short text", () => {
    expect(analyze("hello").score).toBe(0);
    expect(analyze("hello").triggered).toHaveLength(0);
  });
  it("caps the combined score at 100", () => {
    expect(analyze("Congratulations! URGENT! Verify account. Send OTP. Pay by gift card. Click this link bit.ly/abc").score).toBe(100);
  });
  it.each([[29, "Low"], [30, "Medium"], [59, "Medium"], [60, "High"]] as const)("uses the existing risk band at %s", (score, level) => {
    expect(levelFor(score)).toBe(level);
  });
  it("rejects blank text", () => {
    expect(() => analyze("   ")).toThrow();
  });
  it("accepts 5000 characters but rejects 5001", () => {
    expect(analyze("a".repeat(5000)).score).toBe(0);
    expect(() => analyze("a".repeat(5001))).toThrow();
  });
  it("rejects malformed rules rather than silently changing detection", () => {
    expect(() => parseRules("bad rule")).toThrow();
  });
});
