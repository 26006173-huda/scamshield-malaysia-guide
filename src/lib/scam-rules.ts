import rulesText from "./rules.txt?raw";

export type RiskLevel = "Low" | "Medium" | "High";
export const MAX_MESSAGE_LENGTH = 5000;
// Matches LengthRule.java: fewer than 60 characters, with an existing warning sign.
export const SHORT_MESSAGE_LENGTH = 60;

export interface ScamRule {
  id: string;
  label: string;
  weight: number;
  why: string;
  type: "KEYWORD" | "LINK" | "LENGTH";
  test: (text: string) => boolean;
}

export function parseRules(source: string): ScamRule[] {
  return source.split(/\r?\n/).filter((line) => line.trim() && !line.trim().startsWith("#")).map((line, index) => {
    // Regex alternatives contain pipes: only the first two and last pipe delimit fields.
    const first = line.indexOf("|");
    const second = line.indexOf("|", first + 1);
    const last = line.lastIndexOf("|");
    const weight = Number(line.slice(0, first));
    const type = line.slice(first + 1, second);
    const pattern = line.slice(second + 1, last);
    const why = line.slice(last + 1);
    if (first < 1 || second <= first || last <= second || !Number.isFinite(weight) || weight < 0 ||
        (type !== "KEYWORD" && type !== "LINK" && type !== "LENGTH")) throw new Error(`Invalid scam rule ${index + 1}.`);
    // Translate Java's leading case-insensitive flag to JavaScript's regex flag.
    const insensitive = pattern.startsWith("(?i)");
    const regex = new RegExp(insensitive ? pattern.slice(4) : pattern, insensitive ? "i" : "");
    return {
      id: `rule-${index + 1}`, label: type === "LENGTH" ? "Short-message bonus" : `Warning sign ${index + 1}`,
      weight, why, type, test: (text: string) => regex.test(text),
    };
  });
}

export const RULES = parseRules(rulesText);

export interface ScanResult {
  id: string;
  text: string;
  score: number;
  level: RiskLevel;
  triggered: { id: string; label: string; why: string }[];
  at: number;
  verdict?: string;
}

export function levelFor(score: number): RiskLevel {
  if (score >= 60) return "High";
  if (score >= 30) return "Medium";
  return "Low";
}

export function analyze(text: string): Omit<ScanResult, "id" | "at"> {
  if (!text.trim()) throw new Error("Please enter a message to check.");
  if (text.length > MAX_MESSAGE_LENGTH) throw new Error(`Messages must be ${MAX_MESSAGE_LENGTH} characters or fewer.`);
  const triggered = RULES.filter((r) => r.type !== "LENGTH" && r.test(text));
  if (triggered.length > 0 && text.length < SHORT_MESSAGE_LENGTH) {
    triggered.push(...RULES.filter((r) => r.type === "LENGTH"));
  }
  const score = Math.min(100, triggered.reduce((s, r) => s + r.weight, 0));
  return {
    text,
    score,
    level: levelFor(score),
    verdict: score >= 60 ? "HIGH RISK — almost certainly a scam. Do not reply, click links, or send money."
      : score >= 30 ? "SUSPICIOUS — likely a scam. Be very cautious."
      : score >= 15 ? "CAUTION — some warning signs found."
      : "LOW RISK — no strong scam signs detected. Stay alert anyway.",
    triggered: triggered.map(({ id, label, why }) => ({ id, label, why })),
  };
}
