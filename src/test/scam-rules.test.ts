import { describe, it, expect } from "vitest";
import { analyze } from "../lib/scam-rules";

describe("analyze", () => {
  it("flags classic bank OTP scam as High", () => {
    const r = analyze("URGENT: Your Maybank account is suspended. Send your OTP at bit.ly/abc");
    expect(r.level).toBe("High");
  });
  it("treats normal message as Low", () => {
    expect(analyze("Hi, see you at lunch tomorrow?").level).toBe("Low");
  });
});
