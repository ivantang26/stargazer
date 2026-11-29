"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { dict, type Locale } from "@/lib/i18n";

export interface Citation {
  n: number;
  documentId: string;
  versionId: string;
  docTitle: string;
  versionNo: number;
  section: string | null;
  locLabel: string | null;
  excerpt: string;
  superseded: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations: Citation[] | null;
  status: string;
  request_id: string | null;
  feedback?: { kind: string } | null;
  created_at: string;
}

interface ConversationSummary {
  id: string;
  title: string;
  updated_at: string;
}

export interface AskProps {
  locale: Locale;
  orgName: string;
  conversations: ConversationSummary[];
  documents: Array<{ id: string; title: string }>;
  initialConversationId: string | null;
  canGenerate: boolean;
  readOnly: boolean;
  planName: string;
  trialActive: boolean;
  graceActive: boolean;
  resetDate: string | null;
  remaining: number;
  allowance: number;
}

/** Split an answer into text and inline [n] citation markers. */
function renderAnswer(text: string, citations: Citation[], onOpen: (c: Citation) => void, label: string) {
  const parts = text.split(/(\[\d+\])/g);
  return parts.map((part, i) => {
    const m = part.match(/^\[(\d+)\]$/);
    if (!m) return <span key={i}>{part}</span>;
    const n = Number(m[1]);
    const c = citations.find((x) => x.n === n);
    if (!c) return <span key={i}>{part}</span>;
    return (
      <button
        type="button"
        key={i}
        onClick={() => onOpen(c)}
        title={`${label} ${n}: ${c.docTitle}`}
        className="citation-marker"
        aria-label={`${label} ${n}`}
      >
        {n}
      </button>
    );
  });
}

export default function AskClient(props: AskProps) {
  const t = dict(props.locale);
  const a = t.app.ask;
  const [conversations, setConversations] = useState(props.conversations);
  const [activeId, setActiveId] = useState<string | null>(props.initialConversationId);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [scope, setScope] = useState<string>("all");
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{ kind: string; extra?: Record<string, unknown> } | null>(null);
  const [sourcePanel, setSourcePanel] = useState<Citation | null>(null);
  const [feedbackFor, setFeedbackFor] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [remaining, setRemaining] = useState(props.remaining);
  const bottomRef = useRef<HTMLDivElement>(null);
  const lastQuestionRef = useRef<string>("");

  const loadConversation = useCallback(async (id: string) => {
    const res = await fetch(`/api/conversations/${id}`);
    if (!res.ok) return;
    const data = (await res.json()) as { ok: boolean; conversation?: { messages: ChatMessage[] } };
    if (data.ok && data.conversation) setMessages(data.conversation.messages);
  }, []);

  useEffect(() => {
    if (activeId) void loadConversation(activeId);
    else setMessages([]);
  }, [activeId, loadConversation]);

  // Poll while a generation is in flight; cancellation competes server-side.
  useEffect(() => {
    const generating = messages.some((m) => m.status === "generating");
    if (!activeId || !generating) return;
    const timer = setInterval(async () => {
      await loadConversation(activeId);
    }, 1200);
    return () => clearInterval(timer);
  }, [messages, activeId, loadConversation]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages]);

  async function refreshList() {
    // The conversation list is embedded in the server page; a light refresh via
    // the conversations data in messages keeps the sidebar current.
  }

  async function ask(q: string, regenerate = false) {
    const trimmed = q.trim();
    if (!trimmed || busy) return;
    lastQuestionRef.current = trimmed;
    setBusy(true);
    setBanner(null);
    const idempotencyKey = regenerate ? undefined : undefined;
    const res = await fetch("/api/answers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: trimmed,
        conversationId: activeId,
        scopeDocIds: scope === "all" ? null : [scope],
        idempotencyKey,
      }),
    });
    const data = (await res.json()) as {
      ok: boolean;
      conversationId?: string;
      error?: string;
      resetDate?: string;
      deduplicated?: boolean;
    };
    if (!data.ok) {
      setBanner({ kind: data.error ?? "bad_request", extra: { resetDate: data.resetDate } });
      setBusy(false);
      return;
    }
    const convId = data.conversationId!;
    if (!activeId) setActiveId(convId);
    setConversations((prev) =>
      prev.some((c) => c.id === convId)
        ? prev
        : [{ id: convId, title: trimmed.slice(0, 60), updated_at: new Date().toISOString() }, ...prev]
    );
    await loadConversation(convId);
    setRemaining((r) => Math.max(0, r - 1));
    setQuestion("");
    setBusy(false);
    void refreshList();
  }

  async function cancel(requestId: string | null) {
    if (!requestId) return;
    await fetch("/api/answers/cancel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestId }),
    });
    if (activeId) await loadConversation(activeId);
  }

  async function copyWithSources(m: ChatMessage) {
    const sources = (m.citations ?? [])
      .map((c) => `[${c.n}] ${c.docTitle}${c.section ? ` · ${c.section}` : ""} (v${c.versionNo})`)
      .join("\n");
    const text = `${m.content}\n\n${t.app.ask.sources}:\n${sources}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(m.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // clipboard unavailable
    }
  }

  async function deleteConversation(id: string) {
    if (!confirm(a.deleteConversation + "?")) return;
    await fetch(`/api/conversations/${id}`, { method: "DELETE" });
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeId === id) {
      setActiveId(null);
      setMessages([]);
    }
  }

  async function renameConversation(id: string, current: string) {
    const title = prompt(a.renamePrompt, current);
    if (!title) return;
    await fetch(`/api/conversations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, title } : c)));
  }

  const lastUserQuestion = [...messages].reverse().find((m) => m.role === "user")?.content ?? lastQuestionRef.current;

  return (
    <div className="ask-shell">
      <div className="conversation-rail">
        <div className="conversation-rail__header">
          <button
            type="button"
            onClick={() => {
              setActiveId(null);
              setMessages([]);
            }}
            className="btn-secondary w-full"
          >
            {a.newConversation}
          </button>
          <p className="app-meta mt-3 truncate">
            {a.orgBadge}: <span className="font-medium text-ink-900">{props.orgName}</span>
          </p>
        </div>
        <ul className="conversation-list">
          {conversations.map((c) => (
            <li key={c.id} className={`conversation-item ${activeId === c.id ? "is-active" : ""}`}>
              <button type="button" onClick={() => setActiveId(c.id)} className="conversation-item__open">
                {c.title}
              </button>
              <div className="conversation-item__actions">
                <button type="button" onClick={() => void renameConversation(c.id, c.title)} className="conversation-item__action" title={a.renameConversation}>
                  {a.renameConversation}
                </button>
                <button type="button" onClick={() => void deleteConversation(c.id)} className="conversation-item__action hover:!text-red-700" title={a.deleteConversation}>
                  {a.deleteConversation}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="ask-main">
        {(props.trialActive || props.graceActive || props.readOnly) && (
          <div className={`border-b px-4 py-3 text-sm ${props.readOnly || props.graceActive ? "border-amber-200 bg-amber-50 text-amber-900" : "border-line bg-accent-soft text-ink-900"}`}>
            {props.readOnly ? (
              <>
                <strong className="font-medium">{a.readOnlyTitle}</strong> — {a.readOnlyBody}
              </>
            ) : props.graceActive ? (
              a.graceBanner
            ) : (
              a.trialBanner
            )}
          </div>
        )}
        {banner && (
          <div className="border-b border-line bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
            {banner.kind === "quota_exceeded" ? (
              <>
                <strong>{a.quotaExhaustedTitle}</strong>: {a.quotaExhaustedBody}{" "}
                {banner.extra?.resetDate ? `(${a.resetsOn} ${String(banner.extra.resetDate).slice(0, 10)})` : null}{" "}
                <Link href="/app/billing" className="font-medium underline">{a.upgradeCta}</Link>
              </>
            ) : banner.kind === "concurrency_limit" ? (
              <><strong>{a.concurrencyTitle}</strong>: {a.concurrencyBody}</>
            ) : (
              (t.errors as Record<string, string>)[banner.kind] ?? t.errors.bad_request
            )}
          </div>
        )}

        <div className="ask-scroll">
          <div className="ask-thread">
            {messages.length === 0 && (
              <div className="app-empty">
                <p className="app-section-title">{a.title}</p>
                <p className="mt-2">{a.placeholder}</p>
                <p className="app-meta mt-4">{a.privateNote}</p>
              </div>
            )}
            {messages.map((m) =>
              m.role === "user" ? (
                <article key={m.id} className="question-entry">{m.content}</article>
              ) : (
                <article key={m.id} className={`answer-entry ${m.status === "insufficient" ? "answer-entry--insufficient" : m.status === "cancelled" || m.status === "failed" ? "answer-entry--muted" : ""}`}>
                  {m.status === "generating" ? (
                    <div>
                      <p className="app-meta" role="status">{a.generating}</p>
                      <div className="mt-3 space-y-2.5" aria-hidden="true">
                        <div className="shimmer h-3 w-11/12 rounded-sm" />
                        <div className="shimmer h-3 w-4/5 rounded-sm" />
                        <div className="shimmer h-3 w-3/5 rounded-sm" />
                      </div>
                      <button type="button" onClick={() => void cancel(m.request_id)} className="btn-ghost mt-2 text-xs text-red-700">
                        {a.cancelGeneration}
                      </button>
                    </div>
                  ) : m.status === "cancelled" ? (
                    <p className="text-sm text-ink-500">{a.cancelledNote}</p>
                  ) : m.status === "failed" ? (
                    <p className="text-sm text-red-700">{a.failedNote}</p>
                  ) : (
                    <>
                      {m.status === "insufficient" && (
                        <p className="mb-3 text-sm font-medium text-amber-700">{a.insufficient}</p>
                      )}
                      <div className="answer-text">
                        {m.content.split("\n").map((line, i) => (
                          <p key={i}>{renderAnswer(line, m.citations ?? [], (c) => setSourcePanel(c), a.sourceOf)}</p>
                        ))}
                      </div>
                      {(m.citations ?? []).length > 0 && (
                        <div className="answer-sources">
                          {(m.citations ?? []).map((c) => (
                            <button type="button" key={c.n} onClick={() => setSourcePanel(c)} className="answer-source">
                              <span className="citation-marker">{c.n}</span>
                              <span className="answer-source__title">
                                {c.docTitle}
                                {c.section ? ` · ${c.section}` : ""}
                                {c.superseded ? ` · ${a.outdated}` : ""}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                      <div className="answer-actions">
                        <button type="button" onClick={() => void copyWithSources(m)} className="btn-ghost text-xs">
                          {copiedId === m.id ? <span className="copy-flash">{t.common.copied}</span> : a.copyAnswer}
                        </button>
                        {activeId && (
                          <a href={`/api/conversations/${activeId}/export`} className="btn-ghost text-xs">{a.exportConversation}</a>
                        )}
                        <button
                          type="button"
                          onClick={() => void ask(lastUserQuestion, true)}
                          disabled={busy || !props.canGenerate}
                          title={a.regenerateNote}
                          className="btn-ghost text-xs"
                        >
                          {a.regenerate}
                        </button>
                        {feedbackFor === m.id ? (
                          <span className="flex flex-wrap items-center gap-2 rounded-lg bg-paper p-2">
                            {(Object.entries(a.feedbackKinds) as Array<[string, string]>).map(([kind, label]) => (
                              <button
                                type="button"
                                key={kind}
                                onClick={async () => {
                                  await fetch(`/api/messages/${m.id}/feedback`, {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ kind }),
                                  });
                                  setFeedbackFor(null);
                                  if (activeId) await loadConversation(activeId);
                                }}
                                className="rounded border border-line bg-white px-2 py-1 hover:border-accent-600"
                              >
                                {label}
                              </button>
                            ))}
                            <button type="button" onClick={() => setFeedbackFor(null)} className="btn-ghost text-xs">{t.common.close}</button>
                          </span>
                        ) : (
                          <button type="button" onClick={() => setFeedbackFor(m.id)} className="btn-ghost text-xs">
                            {a.feedbackTitle}
                          </button>
                        )}
                        {m.feedback && <span className="text-green-700">{a.feedbackThanks}</span>}
                      </div>
                    </>
                  )}
                </article>
              )
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        <form
          className="ask-composer"
          onSubmit={(e) => {
            e.preventDefault();
            void ask(question);
          }}
        >
          <div className="ask-composer__inner">
            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor="ask-scope" className="app-meta font-medium">{a.scopeLabel}</label>
              <select
                id="ask-scope"
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                className="min-h-9 max-w-full rounded-lg border border-line bg-paper px-3 py-1.5 text-sm text-ink-900 focus:border-accent-600 focus:outline-none sm:max-w-[280px]"
              >
                <option value="all">{a.scopeAll} ({props.documents.length})</option>
                {props.documents.map((d) => (
                  <option key={d.id} value={d.id}>{d.title}</option>
                ))}
              </select>
              <span className="app-meta ml-auto tabular-nums">{remaining}/{props.allowance}</span>
            </div>
            <div className="flex gap-3">
              <label htmlFor="ask-q" className="sr-only">{a.title}</label>
              <input
                id="ask-q"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={a.placeholder}
                className="input"
                maxLength={2000}
                disabled={busy || !props.canGenerate}
              />
              <button type="submit" disabled={busy || !question.trim() || !props.canGenerate} className="btn-primary shrink-0">
                {busy ? a.generating : a.send}
              </button>
            </div>
          </div>
        </form>
      </div>

      {sourcePanel && (
        <>
          <div className="fixed inset-0 z-40 bg-ink-900/30 lg:hidden" onClick={() => setSourcePanel(null)} aria-hidden="true" />
          <aside className="source-panel fixed inset-y-0 right-0 z-50 w-full max-w-md overflow-y-auto border-l border-line p-6 shadow-card lg:static lg:z-auto lg:w-96 lg:shrink-0 lg:shadow-none" role="dialog" aria-label={a.sources}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="citation-marker">{sourcePanel.n}</span>
                  <p className="app-meta">{a.sourceOf} {sourcePanel.n}</p>
                </div>
                <h2 className="app-section-title mt-3">{sourcePanel.docTitle}</h2>
                <p className="app-meta mt-2">
                  {a.versionLabel}{sourcePanel.versionNo}
                  {sourcePanel.section ? ` · ${sourcePanel.section}` : ""}
                  {sourcePanel.locLabel && sourcePanel.locLabel !== sourcePanel.section ? ` · ${sourcePanel.locLabel}` : ""}
                </p>
              </div>
              <button type="button" onClick={() => setSourcePanel(null)} className="btn-ghost shrink-0 text-xs" aria-label={t.common.close}>{t.common.close}</button>
            </div>
            {sourcePanel.superseded && (
              <p className="app-notice border-amber-300 bg-amber-50 text-amber-800">
                {a.outdated}
              </p>
            )}
            <blockquote className="source-panel__excerpt">
              {sourcePanel.excerpt}
            </blockquote>
          </aside>
        </>
      )}
    </div>
  );
}
