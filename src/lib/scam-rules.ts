export type RiskLevel = "Low" | "Medium" | "High";

export interface ScamRule {
  id: string;
  label: string;
  weight: number;
  why: string;
  test: (text: string) => boolean;
}

const has = (re: RegExp) => (t: string) => re.test(t);

export const RULES: ScamRule[] = [
  { id: "urgency", label: "Urgency or pressure", weight: 15, why: "Scammers rush you so you act before thinking.", test: has(/\b(urgent|immediately|segera|within 24 ?h(ours)?|last chance|act now|expire[sd]?|final notice|hari ini)\b/i) },
  { id: "link", label: "Contains a link", weight: 15, why: "Links in unexpected messages often lead to fake login pages.", test: has(/(https?:\/\/|www\.|\b[a-z0-9-]+\.(ly|xyz|top|click|link|info|site|online|shop)\b)/i) },
  { id: "shortlink", label: "Shortened or odd link", weight: 15, why: "Short links hide the real destination.", test: has(/\b(bit\.ly|tinyurl|t\.co|cutt\.ly|shorturl|rb\.gy|is\.gd|wa\.me)\b/i) },
  { id: "credentials", label: "Asks for password, PIN or OTP", weight: 25, why: "Banks and agencies never ask for your OTP, PIN or password.", test: has(/\b(otp|tac|pin|password|kata laluan|verification code|kod pengesahan|ic number|no\.? ?ic)\b/i) },
  { id: "money", label: "Money, prize or refund offer", weight: 15, why: "Unexpected winnings or refunds are a classic lure.", test: has(/\b(won|winner|prize|hadiah|tahniah|congratulations|refund|bayaran balik|rm ?\d[\d,]*|cash ?back|bonus)\b/i) },
  { id: "authority", label: "Impersonates an authority", weight: 20, why: "Pretending to be police, court, bank or LHDN creates fear.", test: has(/\b(pdrm|polis|police|court|mahkamah|lhdn|bank negara|bnm|kastam|customs|mcmc|warrant|waran|maybank|cimb|public bank|pos ?laju|j&t)\b/i) },
  { id: "threat", label: "Threat of account block or arrest", weight: 20, why: "Threats are used to scare you into complying.", test: has(/\b(suspend(ed)?|blocked?|disekat|arrest|tangkap|legal action|tindakan undang|frozen|dibekukan|deactivat)/i) },
  { id: "transfer", label: "Asks you to transfer money", weight: 25, why: "Requests to move money to a 'safe account' are a scam.", test: has(/\b(transfer|pindah(kan)?|bank in|deposit|safe account|akaun selamat|pay (a )?fee|yuran|crypto|usdt|bitcoin)\b/i) },
  { id: "job", label: "Too-good job or investment", weight: 15, why: "Easy money from 'likes' tasks or guaranteed returns is fake.", test: has(/\b(part[- ]?time|kerja sambilan|earn rm|daily income|guaranteed (return|profit)|pulangan|investment|pelaburan|like (and|&) earn)\b/i) },
  { id: "contact", label: "Moves you to WhatsApp/Telegram", weight: 10, why: "Scammers move chats to private apps to avoid detection.", test: has(/\b(whatsapp|telegram|wechat|add me|contact (me|agent))\b/i) },
  { id: "parcel", label: "Fake parcel or delivery notice", weight: 10, why: "Fake delivery notices trick you into paying small 'fees'.", test: has(/\b(parcel|bungkusan|package|delivery failed|penghantaran|redeliver)\b/i) },
];

export interface ScanResult {
  id: string;
  text: string;
  score: number;
  level: RiskLevel;
  triggered: { id: string; label: string; why: string }[];
  at: number;
}

export function levelFor(score: number): RiskLevel {
  if (score >= 50) return "High";
  if (score >= 20) return "Medium";
  return "Low";
}

export function analyze(text: string): Omit<ScanResult, "id" | "at"> {
  const triggered = RULES.filter((r) => r.test(text));
  const score = Math.min(100, triggered.reduce((s, r) => s + r.weight, 0));
  return {
    text,
    score,
    level: levelFor(score),
    triggered: triggered.map(({ id, label, why }) => ({ id, label, why })),
  };
}
