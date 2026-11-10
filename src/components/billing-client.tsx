"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { dict, type Locale } from "@/lib/i18n";

export interface CheckoutInfo {
  id: string;
  planId: string;
  proratedCharge: number | null;
  monthlyAfter: number;
}

export interface EventRow {
  event_id: string;
  type: string;
  status: string;
  result: string | null;
  created_at: string;
}

export default function BillingClient({
  locale,
  isOwner,
  planId,
  canBuyStarter,
  canBuyTeam,
  checkoutTemplate,
  events,
}: {
  locale: Locale;
  isOwner: boolean;
  planId: string;
  canBuyStarter: boolean;
  canBuyTeam: boolean;
  checkoutTemplate: Array<{ id: string; name: string; price: number; monthly: number; disabled: boolean; current: boolean }>;
  events: EventRow[];
}) {
  const t = dict(locale);
  const b = t.app.billing;
  const router = useRouter();
  const [checkout, setCheckout] = useState<CheckoutInfo | null>(null);
  const [result, setResult] = useState<{ kind: "pending" | "failed" | "ok"; text?: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function call(body: Record<string, unknown>) {
    const res = await fetch("/api/billing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return (await res.json()) as { ok: boolean; error?: string } & Record<string, unknown>;
  }

  async function startCheckout(plan: string) {
    setBusy(true);
    setResult(null);
    const data = (await call({ action: "checkout", plan })) as {
      ok: boolean;
      checkout?: { id: string; plan_id: string; prorated_charge_hkd: number | null };
    };
    setBusy(false);
    if (!data.ok || !data.checkout) return;
    setCheckout({
      id: data.checkout.id,
      planId: data.checkout.plan_id,
      proratedCharge: data.checkout.prorated_charge_hkd ?? null,
      monthlyAfter: 0,
    });
  }

  async function pay(outcome: "pay" | "fail" | "delay") {
    if (!checkout) return;
    setBusy(true);
    const data = (await call({ action: "simulate_payment", checkoutId: checkout.id, outcome })) as {
      ok: boolean;
      status?: string;
      message?: string;
    };
    setBusy(false);
    if (!data.ok) return;
    if (data.status === "payment_failed") setResult({ kind: "failed" });
    else if (data.status === "pending_confirmation") setResult({ kind: "pending" });
    else setResult({ kind: "ok" });
    setCheckout(null);
    setTimeout(() => router.refresh(), outcome === "pay" ? 1500 : 400);
  }

  return (
    <>
      {result?.kind === "pending" && (
        <div className="app-notice app-section border-amber-300 bg-amber-50 text-amber-900" role="status">
          <p className="font-medium">{b.pendingTitle}</p>
          <p className="mt-1 text-amber-800">{b.pendingBody}</p>
          <p className="mt-2 text-xs text-amber-700">{b.delayedNote}</p>
        </div>
      )}
      {result?.kind === "failed" && (
        <div className="app-notice app-section border-red-200 bg-red-50 text-red-800" role="alert">
          <p className="font-medium">{b.failedTitle}</p>
          <p className="mt-1 text-red-700">{b.failedBody}</p>
        </div>
      )}
      {result?.kind === "ok" && (
        <div className="app-notice app-section border-green-200 bg-green-50 text-green-800" role="status">
          <p>{b.entitlementNote}</p>
        </div>
      )}

      {checkout && (
        <section className="card app-card app-section border-accent-500/40" role="dialog" aria-label={b.checkoutTitle}>
          <h2 className="app-section-title">{b.checkoutTitle}</h2>
          <p className="app-meta mt-1">{b.checkoutNote}</p>
          <dl className="mt-4 rounded-lg border border-line bg-paper p-4 text-sm">
            <div className="flex justify-between gap-4 py-1">
              <dt className="text-ink-700">{b.proratedCharge}</dt>
              <dd className="font-medium tabular-nums text-ink-900">HKD {checkout.proratedCharge ?? 0}</dd>
            </div>
            <div className="flex justify-between gap-4 py-1">
              <dt className="text-ink-700">{b.monthlyAfter}</dt>
              <dd className="font-medium tabular-nums text-ink-900">HKD {checkout.planId === "team" ? 1499 : 499}</dd>
            </div>
          </dl>
          <div className="mt-4 flex flex-wrap gap-3">
            <button className="btn-primary" disabled={busy} onClick={() => void pay("pay")}>{b.payNow}</button>
            <button className="btn-secondary" disabled={busy} onClick={() => void pay("delay")}>{b.simulateDelay}</button>
            <button className="btn-secondary" disabled={busy} onClick={() => void pay("fail")}>{b.simulateFail}</button>
            <button className="btn-ghost" disabled={busy} onClick={() => setCheckout(null)}>{t.common.cancel}</button>
          </div>
        </section>
      )}

      {isOwner && (
        <section className="card app-card app-section">
          <h2 className="app-section-title">{b.upgradeTitle}</h2>
          <p className="app-meta mt-1">{b.upgradeNote}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {checkoutTemplate.map((plan) => (
              <article key={plan.id} className={`rounded-lg border p-5 ${plan.current ? "border-accent-500/40 bg-accent-soft" : "border-line bg-paper"}`}>
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-medium text-ink-900">{plan.name}</h3>
                  {plan.current && <span className="status status--ready">{b.currentTag}</span>}
                </div>
                <p className="mt-1 text-2xl font-medium tabular-nums text-ink-900">HKD {plan.price}<span className="text-sm text-ink-500">{t.common.perMonth}</span></p>
                <button
                  className={plan.current ? "btn-secondary mt-4 w-full" : "btn-primary mt-4 w-full"}
                  disabled={plan.disabled || plan.current || busy}
                  onClick={() => void startCheckout(plan.id)}
                >
                  {plan.current ? b.currentTag : `${b.choosePlan} ${plan.name}`}
                </button>
              </article>
            ))}
          </div>
          <div className="mt-4 rounded-lg border border-line bg-paper p-4">
            <h3 className="text-sm font-medium text-ink-900">{b.businessTitle}</h3>
            <p className="app-meta mt-1">{b.businessBody}</p>
            <Link href={`/${locale}/contact`} className="mt-2 inline-flex min-h-8 items-center text-sm font-medium text-accent-600 hover:underline">{b.businessCta}</Link>
          </div>
        </section>
      )}

      {isOwner && (
        <section className="card app-card app-section">
          <h2 className="app-section-title">{b.paymentMethodTitle}</h2>
          <p className="mt-1 text-sm text-ink-700">{b.paymentMethodBody}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              className="btn-secondary"
              disabled={busy || planId === "trial"}
              onClick={async () => {
                setBusy(true);
                await call({ action: "simulate_renewal", outcome: "fail" });
                setBusy(false);
                router.refresh();
              }}
            >
              {b.simulateRenewFail}
            </button>
            <button
              className="btn-secondary"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                await call({ action: "simulate_renewal", outcome: "paid" });
                setBusy(false);
                router.refresh();
              }}
            >
              {b.simulateRenewPaid}
            </button>
          </div>
        </section>
      )}

      {events.length > 0 && (
        <section className="card app-card app-section overflow-x-auto">
          <h2 className="app-section-title">{b.webhookTitle}</h2>
          <p className="app-meta mt-1">{b.webhookBody}</p>
          <table className="app-table mt-4">
            <caption className="sr-only">{b.webhookTitle}</caption>
            <thead>
              <tr>
                <th scope="col">{b.eventCol}</th>
                <th scope="col">{b.typeCol}</th>
                <th scope="col">{b.statusCol}</th>
                <th scope="col"><span className="sr-only">{b.redeliver}</span></th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e.event_id}>
                  <td className="font-mono text-xs">{e.event_id.slice(0, 16)}…</td>
                  <td className="font-mono text-xs text-ink-900">{e.type}</td>
                  <td>
                    <span className={`status ${e.status === "processed" ? "status--ready" : e.status === "ignored" ? "status--neutral" : "status--pending"}`}>
                      {e.status}{e.result ? ` · ${e.result}` : ""}
                    </span>
                  </td>
                  <td>
                    {isOwner && e.status !== "received" && (
                      <button
                        className="btn-ghost text-xs"
                        onClick={async () => {
                          await call({ action: "redeliver_event", eventId: e.event_id });
                          router.refresh();
                        }}
                      >
                        {b.redeliver}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
}
