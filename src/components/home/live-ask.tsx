"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUp, CaretDown, FileText, WarningCircle } from "@phosphor-icons/react";
import { dict, type Locale } from "@/lib/i18n";
import { DEMO_SUGGESTED_QUESTIONS } from "@/lib/demo-data";
import Scramble from "@/components/scramble";

interface DemoCitation {
  n: number;
  docTitle: string;
  section: string | null;
  versionNo: number;
  excerpt: string;
}

/**
 * The hero's working panel, drawn as the session log: suggested questions
 * are pre-printed entry lines, an answer lands as a timestamped entry with
 * its citations stamped as tickets, and "not in the documents" is logged
 * with the same dignity. Wired to the demo API; falls back to the static
 * example answer without script. The mast datum decodes once per session
 * through the shared Scramble accent (one motion policy for every timer).
 */
export default function LiveAsk({ locale }: { locale: Locale }) {
  const t = dict(locale);
  const zh = locale === "zh-hant";
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<"complete" | "insufficient">("complete");
  const [citations, setCitations] = useState<DemoCitation[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  const [clock, setClock] = useState("");
  const [loggedAt, setLoggedAt] = useState("");

  // The session datum: today's date, client-side so the server render stays stable.
  useEffect(() => {
    setClock(
      new Intl.DateTimeFormat(zh ? "zh-HK" : "en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(new Date())
    );
  }, [zh]);

  const suggestions = (zh ? DEMO_SUGGESTED_QUESTIONS.zh : DEMO_SUGGESTED_QUESTIONS.en).slice(0, 3);

  async function ask(q: string) {
    const trimmed = q.trim();
    if (!trimmed || state === "busy") return;
    setAsked(trimmed);
    setQuestion("");
    setOpen(null);
    setState("busy");
    try {
      const res = await fetch("/api/demo/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        answer?: string;
        status?: "complete" | "insufficient";
        citations?: DemoCitation[];
      };
      if (!res.ok || !data.ok) {
        setState("error");
        return;
      }
      setAnswer(data.answer ?? "");
      setStatus(data.status ?? "complete");
      setCitations(data.citations ?? []);
      setLoggedAt(new Intl.DateTimeFormat(zh ? "zh-HK" : "en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(new Date()));
      setState("done");
    } catch {
      setState("error");
    }
  }

  return (
    <div className="ps-panel overflow-hidden shadow-[var(--shadow)]">
      <div className="log-mast">
        <strong>{t.home.liveLabel}</strong>
        <span>
          <Scramble text={clock ? `${clock} · ${zh ? "北光貿易有限公司" : "Northlight Trading Co."}` : ""} />
        </span>
      </div>

      <div className="h-[400px] overflow-y-auto px-5 py-4" aria-live="polite">
        {state === "idle" && (
          <div>
            <p className="text-[13.5px] text-ps-muted">{t.demo.suggestedTitle}</p>
            <ul className="mt-1">
              {suggestions.map((q, i) => (
                <li key={q}>
                  <button
                    type="button"
                    onClick={() => void ask(q)}
                    className="lift group flex w-full items-baseline gap-3 border-b border-ps-line py-3 text-left transition last:border-b-0 hover:bg-ps-sunk/60"
                  >
                    <span className="w-7 shrink-0 font-mono text-[11px] font-medium text-ps-accent">
                      {String(i + 1).padStart(3, "0")}
                    </span>
                    <span className="text-[14.5px] leading-snug text-ps-ink transition group-hover:text-ps-accent">{q}</span>
                  </button>
                </li>
              ))}
            </ul>
            {/* A pre-printed entry from the sample corpus, so the log shows what
                it does before the first question. Real corpus content, labelled. */}
            <div className="log-entry-fresh mt-4 border-t border-ps-line pt-3">
              <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ps-muted">
                {t.home.exampleLabel}
              </p>
              <p className="doc-voice text-[15px] leading-relaxed text-ps-ink">
                {renderWithCitations(t.demo.exampleBody)}
              </p>
              <div className="stamp-cite mt-2">
                <div className="flex items-center gap-2.5 rounded-[var(--r-sm)] bg-ps-sunk px-3 py-2 text-[13.5px] text-ps-ink">
                  <span className="ui-cite !m-0">1</span>
                  <FileText size={15} className="shrink-0 text-ps-muted" />
                  <span className="min-w-0 flex-1 truncate">
                    {zh ? "採購申請政策 · 第 2 節" : "Purchase Request Policy · Section 2"}
                    <span className="font-mono text-[11.5px] text-ps-muted"> v3</span>
                  </span>
                </div>
              </div>
            </div>
            <noscript>
              <p className="mt-5 text-[15px] leading-relaxed text-ps-ink">{t.demo.exampleBody}</p>
            </noscript>
          </div>
        )}

        {state !== "idle" && (
          <div className="mt-1 flex justify-end">
            <div className="max-w-[85%] rounded-[var(--r-sm)] bg-ps-sunk px-3.5 py-2.5 text-[14.5px] text-ps-ink">
              {asked}
            </div>
          </div>
        )}

        {state === "busy" && (
          <div className="mt-5 space-y-2.5" aria-label={t.demo.asking}>
            <div className="shimmer h-3 w-11/12 rounded-sm" />
            <div className="shimmer h-3 w-4/5 rounded-sm" />
            <div className="shimmer h-3 w-3/5 rounded-sm" />
          </div>
        )}

        {state === "error" && (
          <div className="mt-5 flex gap-3 rounded-[var(--r-sm)] bg-ps-warn-soft p-3.5 text-[14px] text-ps-ink">
            <WarningCircle size={18} className="mt-0.5 shrink-0 text-ps-warn" />
            <div>
              <p>{t.demo.quotaError}</p>
              <Link href={`/${locale}/signup`} className="mt-2 inline-block font-medium text-ps-accent underline underline-offset-4">
                {t.common.startTrial}
              </Link>
            </div>
          </div>
        )}

        {state === "done" && (
          <div className="log-entry-fresh mt-4">
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ps-muted">
              {loggedAt}
            </p>
            {status === "insufficient" && (
              <p className="mb-2 flex items-center gap-1.5 text-[13.5px] font-medium text-ps-warn">
                <WarningCircle size={16} />
                {t.demo.insufficientTitle}
              </p>
            )}
            <p className="doc-voice whitespace-pre-wrap text-ps-ink">
              {renderWithCitations(answer)}
            </p>
            {citations.length > 0 && (
              <ul className="mt-4 space-y-1.5">
                {citations.map((c) => (
                  <li key={c.n} className="stamp-cite rounded-[var(--r-sm)] bg-ps-sunk">
                    <button
                      type="button"
                      onClick={() => setOpen(open === c.n ? null : c.n)}
                      aria-expanded={open === c.n}
                      className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13.5px] text-ps-ink"
                    >
                      <span className="ui-cite !m-0">{c.n}</span>
                      <FileText size={15} className="shrink-0 text-ps-muted" />
                      <span className="min-w-0 flex-1 truncate">
                        {c.docTitle}
                        {c.section ? `, ${c.section}` : ""}
                        <span className="font-mono text-[11.5px] text-ps-muted"> v{c.versionNo}</span>
                      </span>
                      <CaretDown size={14} className={`shrink-0 text-ps-muted transition ${open === c.n ? "rotate-180" : ""}`} />
                    </button>
                    {open === c.n && (
                      <p className="doc-voice border-t border-ps-line px-3 py-2.5 text-[14px] leading-relaxed text-ps-muted">{c.excerpt}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <form
        className="flex items-center gap-2 border-t border-ps-line bg-ps-bg p-3"
        onSubmit={(e) => {
          e.preventDefault();
          void ask(question);
        }}
      >
        <label htmlFor="live-q" className="sr-only">
          {t.demo.inputLabel}
        </label>
        <input
          id="live-q"
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={t.demo.inputPlaceholder}
          maxLength={400}
          className="h-10 min-w-0 flex-1 bg-transparent px-2 text-[15px] text-ps-ink placeholder:text-ps-muted focus:outline-none"
        />
        <button
          type="submit"
          disabled={state === "busy" || !question.trim()}
          aria-label={t.home.liveCta}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--r-sm)] bg-ps-accent text-ps-accent-ink transition hover:bg-[color:var(--accent-strong)] active:translate-y-px disabled:opacity-40"
        >
          <ArrowUp size={18} weight="bold" />
        </button>
      </form>
    </div>
  );
}

function renderWithCitations(text: string) {
  return text.split(/(\[\d+\])/g).map((part, i) => {
    const m = part.match(/^\[(\d+)\]$/);
    if (!m) return <span key={i}>{part}</span>;
    return (
      <span key={i} className="ui-cite">
        {m[1]}
      </span>
    );
  });
}
