
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  Loader2,
  History,
  Trash2,
  ExternalLink,
  Phone,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import type { RiskLevel, ScanResult } from "@/lib/scam-rules";
import { addScan, readHistory, writeHistory } from "@/lib/scan-history";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SemakScam — Check suspicious messages" },
      {
        name: "description",
        content:
          "Paste a suspicious SMS or message to see its scam risk and how to stay safe in Malaysia.",
      },
      {
        property: "og:title",
        content: "SemakScam — Check suspicious messages",
      },
      {
        property: "og:description",
        content: "Scam risk checker with Malaysian cyber safety resources.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const API_URL =
  "https://tradition-believe-hear-remark.trycloudflare.com/check";

const levelStyle: Record<RiskLevel, string> = {
  Low: "bg-risk-low/15 text-risk-low border-risk-low/30",
  Medium: "bg-risk-med/15 text-risk-med border-risk-med/30",
  High: "bg-risk-high/15 text-risk-high border-risk-high/30",
};

const STEPS = [
  "Do not click any links or download attachments in the message.",
  "Never share your OTP, TAC, PIN, password or IC details with anyone.",
  "Call your bank or the agency using the number on their official website, not the one in the message.",
  "If you transferred money, call the National Scam Response Centre at 997 immediately.",
  "Check the phone number or account on PDRM Semak Mule before paying anyone.",
  "Block the sender and report the message to MCMC.",
];

const RESOURCES = [
  {
    name: "National Scam Response Centre (NSRC)",
    desc: "Hotline 997 — report money lost to scams",
    url: "https://www.nfcc.jpm.gov.my/",
  },
  {
    name: "PDRM Semak Mule",
    desc: "Check phone & bank account numbers",
    url: "https://semakmule.rmp.gov.my/",
  },
  {
    name: "Cyber999 – CyberSecurity Malaysia",
    desc: "Report phishing & cyber incidents",
    url: "https://www.mycert.org.my/",
  },
  {
    name: "MCMC Aduan",
    desc: "Report scam SMS and calls",
    url: "https://aduan.mcmc.gov.my/",
  },
  {
    name: "BNM Financial Consumer Alert",
    desc: "List of unauthorised companies",
    url: "https://www.bnm.gov.my/financial-consumer-alert-list",
  },
  {
    name: "CyberSAFE Malaysia",
    desc: "Online safety tips and awareness",
    url: "https://www.cybersafe.my/",
  },
];

function Index() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [history, setHistory] = useState<ScanResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      setHistory(readHistory(localStorage));
    } catch {
      // Ignore unavailable local storage.
    }
  }, []);

  const save = (h: ScanResult[]) => {
    setHistory(h);

    try {
      writeHistory(localStorage, h);
    } catch {
      // History is optional when storage is unavailable.
    }
  };

  const check = async () => {
    if (loading || !text.trim()) return;

    setLoading(true);
    setResult(null);
    setError(null);

    try {
      // Send message to the Java backend.
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          message: text.trim(),
        }).toString(),
      });

      if (!response.ok) {
        throw new Error(
          `Unable to check message. Server returned ${response.status}.`
        );
      }

      // Read backend response.
      const data = await response.json();

      // Validate backend response.
      if (
        typeof data.score !== "number" ||
        !["Low", "Medium", "High"].includes(data.verdict) ||
        !Array.isArray(data.reasons)
      ) {
        throw new Error("Invalid response received from scam checking server.");
      }

      // Convert backend response into ScanResult.
      const r: ScanResult = {
        id: crypto.randomUUID(),
        at: Date.now(),
        text: text.trim(),
        score: data.score,
        level: data.verdict as RiskLevel,
        verdict: data.verdict,
        triggered: data.reasons.map(
          (reason: string, index: number) => ({
            id: String(index),
            label: reason,
            why: reason,
          })
        ),
      };

      // Display and save results.
      setResult(r);
      save(addScan(history, r));
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to check this message. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4">
          <div className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
            <ShieldCheck className="size-5" />
          </div>

          <div>
            <h1 className="font-display text-xl font-bold">
              SemakScam
            </h1>
            <p className="text-sm text-muted-foreground">
              Check suspicious messages before you act
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-6">

          {/* Message input */}
          <section className="rounded-2xl border bg-card p-6 shadow-soft">
            <label
              htmlFor="msg"
              className="font-display text-lg font-semibold"
            >
              Paste a suspicious message or SMS
            </label>

            <Textarea
              id="msg"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={8}
              placeholder="e.g. URGENT: Your bank account will be suspended. Verify at bit.ly/xyz and send the OTP..."
              className="mt-3 min-h-48 text-base"
            />

            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="text-xs text-muted-foreground">
                Messages are sent to the scam checking server and may be saved
                there. Avoid personal or sensitive details.
              </span>

              <Button
                size="lg"
                onClick={check}
                disabled={loading || !text.trim()}
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Checking…
                  </>
                ) : (
                  "Check Message"
                )}
              </Button>
            </div>
          </section>

          {/* Error message */}
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-risk-high/30 bg-risk-high/15 p-4 text-sm text-risk-high"
            >
              {error}
            </p>
          )}

          {/* Loading indicator */}
          {loading && (
            <div className="flex items-center justify-center gap-3 rounded-2xl border bg-card p-10 text-muted-foreground">
              <Loader2 className="size-6 animate-spin text-primary" />
              Analysing message…
            </div>
          )}

          {/* Scam checking results */}
          {result && !loading && (
            <section className="rounded-2xl border bg-card p-6 shadow-soft">

              <div className="flex flex-wrap items-center gap-4">
                {result.level === "Low" ? (
                  <ShieldCheck className="size-8 text-risk-low" />
                ) : (
                  <ShieldAlert className="size-8 text-risk-high" />
                )}

                <span
                  className={`rounded-full border px-3 py-1 text-sm font-semibold ${
                    levelStyle[result.level]
                  }`}
                >
                  {result.level} risk
                </span>

                <div className="ml-auto text-right">
                  <div className="font-display text-3xl font-bold">
                    {result.score}
                    <span className="text-base text-muted-foreground">
                      /100
                    </span>
                  </div>

                  <div className="text-xs text-muted-foreground">
                    Risk score
                  </div>
                </div>
              </div>

              {/* Risk score progress bar */}
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full ${
                    result.level === "High"
                      ? "bg-risk-high"
                      : result.level === "Medium"
                        ? "bg-risk-med"
                        : "bg-risk-low"
                  }`}
                  style={{
                    width: `${Math.max(
                      0,
                      Math.min(result.score, 100)
                    )}%`,
                  }}
                />
              </div>

              {/* Backend verdict */}
              {result.verdict && (
                <p className="mt-4 text-sm font-medium">
                  {result.verdict}
                </p>
              )}

              {/* Backend reasons */}
              <h3 className="mt-6 font-display font-semibold">
                Why it looks suspicious
              </h3>

              {result.triggered.length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  No common scam signs found. Still stay careful if you
                  don't know the sender.
                </p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {result.triggered.map((t) => (
                    <li
                      key={t.id}
                      className="rounded-lg border bg-muted/40 p-3"
                    >
                      <div className="text-sm font-medium">
                        {t.label}
                      </div>

                      <div className="text-sm text-muted-foreground">
                        {t.why}
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {/* Safety recommendations */}
              <h3 className="mt-6 font-display font-semibold">
                What you should do
              </h3>

              <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
                {STEPS.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </section>
          )}

          {/* Malaysian cyber safety resources */}
          <section className="rounded-2xl border bg-card p-6">
            <h3 className="font-display font-semibold">
              Malaysian cyber safety help
            </h3>

            <div className="mt-3 flex items-center gap-2 rounded-lg bg-primary/10 p-3 text-sm">
              <Phone className="size-4 text-primary" />
              Lost money? Call <strong>NSRC 997</strong> right away.
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {RESOURCES.map((r) => (
                <a
                  key={r.url}
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group rounded-lg border p-3 transition-colors hover:border-primary"
                >
                  <div className="flex items-center justify-between gap-2 text-sm font-medium">
                    {r.name}
                    <ExternalLink className="size-3.5 shrink-0 text-muted-foreground group-hover:text-primary" />
                  </div>

                  <div className="text-xs text-muted-foreground">
                    {r.desc}
                  </div>
                </a>
              ))}
            </div>
          </section>
        </div>

        {/* Recent scan history */}
        <aside className="h-fit rounded-2xl border bg-card p-5 lg:sticky lg:top-6">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display font-semibold">
              <History className="size-4" />
              Recent scans
            </h3>

            {history.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => save([])}
              >
                <Trash2 />
                Clear
              </Button>
            )}
          </div>

          {history.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              No scans yet.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {history.map((h) => (
                <li key={h.id}>
                  <Button
                    variant="outline"
                    disabled={loading}
                    className="h-auto w-full flex-col items-stretch whitespace-normal rounded-lg p-3 text-left"
                    onClick={() => {
                      setError(null);
                      setResult(h);
                      setText(h.text);
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${
                          levelStyle[h.level]
                        }`}
                      >
                        {h.level} · {h.score}
                      </span>

                      <span className="text-xs text-muted-foreground">
                        {new Date(h.at).toLocaleString()}
                      </span>
                    </div>

                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {h.text}
                    </p>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </main>
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  Loader2,
  History,
  Trash2,
  ExternalLink,
  Phone,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import type { RiskLevel, ScanResult } from "@/lib/scam-rules";
import { addScan, readHistory, writeHistory } from "@/lib/scan-history";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SemakScam — Check suspicious messages" },
      {
        name: "description",
        content:
          "Paste a suspicious SMS or message to see its scam risk and how to stay safe in Malaysia.",
      },
      {
        property: "og:title",
        content: "SemakScam — Check suspicious messages",
      },
      {
        property: "og:description",
        content: "Scam risk checker with Malaysian cyber safety resources.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const API_URL =
  "https://tradition-believe-hear-remark.trycloudflare.com/check";

const levelStyle: Record<RiskLevel, string> = {
  Low: "bg-risk-low/15 text-risk-low border-risk-low/30",
  Medium: "bg-risk-med/15 text-risk-med border-risk-med/30",
  High: "bg-risk-high/15 text-risk-high border-risk-high/30",
};

const STEPS = [
  "Do not click any links or download attachments in the message.",
  "Never share your OTP, TAC, PIN, password or IC details with anyone.",
  "Call your bank or the agency using the number on their official website, not the one in the message.",
  "If you transferred money, call the National Scam Response Centre at 997 immediately.",
  "Check the phone number or account on PDRM Semak Mule before paying anyone.",
  "Block the sender and report the message to MCMC.",
];

const RESOURCES = [
  {
    name: "National Scam Response Centre (NSRC)",
    desc: "Hotline 997 — report money lost to scams",
    url: "https://www.nfcc.jpm.gov.my/",
  },
  {
    name: "PDRM Semak Mule",
    desc: "Check phone & bank account numbers",
    url: "https://semakmule.rmp.gov.my/",
  },
  {
    name: "Cyber999 – CyberSecurity Malaysia",
    desc: "Report phishing & cyber incidents",
    url: "https://www.mycert.org.my/",
  },
  {
    name: "MCMC Aduan",
    desc: "Report scam SMS and calls",
    url: "https://aduan.mcmc.gov.my/",
  },
  {
    name: "BNM Financial Consumer Alert",
    desc: "List of unauthorised companies",
    url: "https://www.bnm.gov.my/financial-consumer-alert-list",
  },
  {
    name: "CyberSAFE Malaysia",
    desc: "Online safety tips and awareness",
    url: "https://www.cybersafe.my/",
  },
];

function Index() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [history, setHistory] = useState<ScanResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      setHistory(readHistory(localStorage));
    } catch {
      // Ignore unavailable local storage.
    }
  }, []);

  const save = (h: ScanResult[]) => {
    setHistory(h);

    try {
      writeHistory(localStorage, h);
    } catch {
      // History is optional when storage is unavailable.
    }
  };

  const check = async () => {
    if (loading || !text.trim()) return;

    setLoading(true);
    setResult(null);
    setError(null);

    try {
      // Send message to the Java backend.
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          message: text.trim(),
        }).toString(),
      });

      if (!response.ok) {
        throw new Error(
          `Unable to check message. Server returned ${response.status}.`
        );
      }

      // Read backend response.
      const data = await response.json();

      // Validate backend response.
      if (
        typeof data.score !== "number" ||
        !["Low", "Medium", "High"].includes(data.verdict) ||
        !Array.isArray(data.reasons)
      ) {
        throw new Error("Invalid response received from scam checking server.");
      }

      // Convert backend response into ScanResult.
      const r: ScanResult = {
        id: crypto.randomUUID(),
        at: Date.now(),
        text: text.trim(),
        score: data.score,
        level: data.verdict as RiskLevel,
        verdict: data.verdict,
        triggered: data.reasons.map(
          (reason: string, index: number) => ({
            id: String(index),
            label: reason,
            why: reason,
          })
        ),
      };

      // Display and save results.
      setResult(r);
      save(addScan(history, r));
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to check this message. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4">
          <div className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
            <ShieldCheck className="size-5" />
          </div>

          <div>
            <h1 className="font-display text-xl font-bold">
              SemakScam
            </h1>
            <p className="text-sm text-muted-foreground">
              Check suspicious messages before you act
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-6">

          {/* Message input */}
          <section className="rounded-2xl border bg-card p-6 shadow-soft">
            <label
              htmlFor="msg"
              className="font-display text-lg font-semibold"
            >
              Paste a suspicious message or SMS
            </label>

            <Textarea
              id="msg"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={8}
              placeholder="e.g. URGENT: Your bank account will be suspended. Verify at bit.ly/xyz and send the OTP..."
              className="mt-3 min-h-48 text-base"
            />

            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="text-xs text-muted-foreground">
                Messages are sent to the scam checking server and may be saved
                there. Avoid personal or sensitive details.
              </span>

              <Button
                size="lg"
                onClick={check}
                disabled={loading || !text.trim()}
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Checking…
                  </>
                ) : (
                  "Check Message"
                )}
              </Button>
            </div>
          </section>

          {/* Error message */}
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-risk-high/30 bg-risk-high/15 p-4 text-sm text-risk-high"
            >
              {error}
            </p>
          )}

          {/* Loading indicator */}
          {loading && (
            <div className="flex items-center justify-center gap-3 rounded-2xl border bg-card p-10 text-muted-foreground">
              <Loader2 className="size-6 animate-spin text-primary" />
              Analysing message…
            </div>
          )}

          {/* Scam checking results */}
          {result && !loading && (
            <section className="rounded-2xl border bg-card p-6 shadow-soft">

              <div className="flex flex-wrap items-center gap-4">
                {result.level === "Low" ? (
                  <ShieldCheck className="size-8 text-risk-low" />
                ) : (
                  <ShieldAlert className="size-8 text-risk-high" />
                )}

                <span
                  className={`rounded-full border px-3 py-1 text-sm font-semibold ${
                    levelStyle[result.level]
                  }`}
                >
                  {result.level} risk
                </span>

                <div className="ml-auto text-right">
                  <div className="font-display text-3xl font-bold">
                    {result.score}
                    <span className="text-base text-muted-foreground">
                      /100
                    </span>
                  </div>

                  <div className="text-xs text-muted-foreground">
                    Risk score
                  </div>
                </div>
              </div>

              {/* Risk score progress bar */}
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full ${
                    result.level === "High"
                      ? "bg-risk-high"
                      : result.level === "Medium"
                        ? "bg-risk-med"
                        : "bg-risk-low"
                  }`}
                  style={{
                    width: `${Math.max(
                      0,
                      Math.min(result.score, 100)
                    )}%`,
                  }}
                />
              </div>

              {/* Backend verdict */}
              {result.verdict && (
                <p className="mt-4 text-sm font-medium">
                  {result.verdict}
                </p>
              )}

              {/* Backend reasons */}
              <h3 className="mt-6 font-display font-semibold">
                Why it looks suspicious
              </h3>

              {result.triggered.length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  No common scam signs found. Still stay careful if you
                  don't know the sender.
                </p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {result.triggered.map((t) => (
                    <li
                      key={t.id}
                      className="rounded-lg border bg-muted/40 p-3"
                    >
                      <div className="text-sm font-medium">
                        {t.label}
                      </div>

                      <div className="text-sm text-muted-foreground">
                        {t.why}
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {/* Safety recommendations */}
              <h3 className="mt-6 font-display font-semibold">
                What you should do
              </h3>

              <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
                {STEPS.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </section>
          )}

          {/* Malaysian cyber safety resources */}
          <section className="rounded-2xl border bg-card p-6">
            <h3 className="font-display font-semibold">
              Malaysian cyber safety help
            </h3>

            <div className="mt-3 flex items-center gap-2 rounded-lg bg-primary/10 p-3 text-sm">
              <Phone className="size-4 text-primary" />
              Lost money? Call <strong>NSRC 997</strong> right away.
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {RESOURCES.map((r) => (
                <a
                  key={r.url}
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group rounded-lg border p-3 transition-colors hover:border-primary"
                >
                  <div className="flex items-center justify-between gap-2 text-sm font-medium">
                    {r.name}
                    <ExternalLink className="size-3.5 shrink-0 text-muted-foreground group-hover:text-primary" />
                  </div>

                  <div className="text-xs text-muted-foreground">
                    {r.desc}
                  </div>
                </a>
              ))}
            </div>
          </section>
        </div>

        {/* Recent scan history */}
        <aside className="h-fit rounded-2xl border bg-card p-5 lg:sticky lg:top-6">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display font-semibold">
              <History className="size-4" />
              Recent scans
            </h3>

            {history.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => save([])}
              >
                <Trash2 />
                Clear
              </Button>
            )}
          </div>

          {history.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              No scans yet.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {history.map((h) => (
                <li key={h.id}>
                  <Button
                    variant="outline"
                    disabled={loading}
                    className="h-auto w-full flex-col items-stretch whitespace-normal rounded-lg p-3 text-left"
                    onClick={() => {
                      setError(null);
                      setResult(h);
                      setText(h.text);
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${
                          levelStyle[h.level]
                        }`}
                      >
                        {h.level} · {h.score}
                      </span>

                      <span className="text-xs text-muted-foreground">
                        {new Date(h.at).toLocaleString()}
                      </span>
                    </div>

                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {h.text}
                    </p>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </main>
    </div>
  );
}

