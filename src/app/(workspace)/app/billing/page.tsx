import { redirect } from "next/navigation";
import { requireOrgContext } from "@/lib/data-access";
import { currentUser } from "@/lib/auth";
import { dict, type Locale } from "@/lib/i18n";
import { getDb } from "@/lib/db";
import { PLANS, formatHkd } from "@/lib/plans";
import { formatDate } from "@/lib/util";
import BillingClient, { type EventRow } from "@/components/billing-client";
import CancelResumeButtons from "@/components/billing-cancel-resume";

export default async function BillingPage() {
  const guard = await requireOrgContext("member");
  if (!guard.ok) redirect("/app");
  const { ctx } = guard;
  const user = await currentUser();
  const locale: Locale = user?.locale ?? "en";
  const t = dict(locale);
  const b = t.app.billing;
  const zh = locale === "zh-hant";
  const ent = ctx.entitlements;
  const sub = getDb().prepare("SELECT * FROM subscriptions WHERE org_id = ?").get(ctx.orgId) as {
    status: string;
    current_period_start: string | null;
    current_period_end: string | null;
    cancel_at_period_end: number;
    grace_ends_at: string | null;
    read_only_until: string | null;
  };

  const invoices = getDb()
    .prepare("SELECT * FROM invoices WHERE org_id = ? ORDER BY created_at DESC LIMIT 12")
    .all(ctx.orgId) as Array<{
    number: string;
    amount_hkd: number;
    kind: string;
    status: string;
    created_at: string;
  }>;

  const events = getDb()
    .prepare("SELECT event_id, type, status, result, created_at FROM billing_events WHERE org_id = ? ORDER BY created_at DESC LIMIT 10")
    .all(ctx.orgId) as Array<{ event_id: string; type: string; status: string; result: string | null; created_at: string }>;

  const isPaid = ["active", "cancel_at_period_end", "past_due"].includes(sub.status);

  return (
    <div className="app-page app-page--reading">
      <header className="app-header">
        <div>
          <h1 className="app-title">{b.title}</h1>
          <p className="app-subtitle">{b.subtitle}</p>
        </div>
      </header>

      <section className="card app-card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="app-meta">{b.currentPlan}</p>
            <h2 className="mt-1 text-2xl font-medium text-ink-900">{zh ? PLANS[ent.plan].nameZh : PLANS[ent.plan].nameEn}</h2>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink-700">
              <span>{b.statusLabel}:</span>
              <span className={`status ${sub.status === "active" || sub.status === "trialing" ? "status--ready" : sub.status === "past_due" ? "status--failed" : sub.status === "canceled" || sub.status === "read_only" ? "status--neutral" : "status--pending"}`}>
                {b.statuses[sub.status as keyof typeof b.statuses]}
              </span>
            </p>
          </div>
          {ent.plan === "trial" && (
            <p className="app-meta max-w-sm sm:text-right">{t.pricing.planTrialTagline}</p>
          )}
        </div>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
          {sub.current_period_start && sub.current_period_end && (
            <div>
              <dt className="app-meta">{b.periodLabel}</dt>
              <dd className="mt-1 font-medium tabular-nums text-ink-900">{formatDate(sub.current_period_start, locale)} – {formatDate(sub.current_period_end, locale)}</dd>
            </div>
          )}
          {sub.status === "cancel_at_period_end" && sub.current_period_end && (
            <div>
              <dt className="app-meta">{b.endsLabel}</dt>
              <dd className="mt-1 font-medium tabular-nums text-amber-800">{formatDate(sub.current_period_end, locale)}</dd>
            </div>
          )}
          {sub.grace_ends_at && (
            <div>
              <dt className="app-meta">{b.graceEndsLabel}</dt>
              <dd className="mt-1 font-medium tabular-nums text-amber-800">{formatDate(sub.grace_ends_at, locale)}</dd>
            </div>
          )}
          {sub.read_only_until && (
            <div>
              <dt className="app-meta">{b.readOnlyUntilLabel}</dt>
              <dd className="mt-1 font-medium tabular-nums text-ink-900">{formatDate(sub.read_only_until, locale)}</dd>
            </div>
          )}
          <div>
            <dt className="app-meta">{t.app.usage.allowanceTitle}</dt>
            <dd className="mt-1 font-medium tabular-nums text-ink-900">{ent.used} / {ent.allowance}</dd>
          </div>
        </dl>
        {ctx.role === "owner" && isPaid && (
          <div className="mt-6 border-t border-line pt-4">
            <h3 className="text-sm font-medium text-ink-900">{b.cancelTitle}</h3>
            <p className="app-meta mt-1">{b.cancelNote}</p>
            <div className="mt-4">
              <CancelResumeButtons
                cancelling={sub.cancel_at_period_end === 1}
                labels={{ cancel: b.cancelCta, resume: b.resumeCta, busy: t.common.loading }}
              />
            </div>
          </div>
        )}
      </section>

      {invoices.length > 0 && (
        <section className="card app-card app-section overflow-x-auto">
          <h2 className="app-section-title">{b.invoicesTitle}</h2>
          <table className="app-table mt-4">
            <caption className="sr-only">{b.invoicesTitle}</caption>
            <thead>
              <tr>
                <th scope="col">{b.invoiceNumber}</th>
                <th scope="col">{b.invoiceKind}</th>
                <th scope="col">{b.invoiceAmount}</th>
                <th scope="col">{b.invoiceDate}</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.number}>
                  <td className="font-mono text-xs text-ink-900">{inv.number}</td>
                  <td>{b.kinds[inv.kind as keyof typeof b.kinds] ?? inv.kind}</td>
                  <td className="font-medium tabular-nums text-ink-900">{formatHkd(inv.amount_hkd)}</td>
                  <td className="text-xs text-ink-500">{formatDate(inv.created_at, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <BillingClient
        locale={locale}
        isOwner={ctx.role === "owner"}
        planId={ent.plan}
        canBuyStarter={ent.plan !== "starter"}
        canBuyTeam={ent.plan !== "team"}
        checkoutTemplate={[
          {
            id: "starter",
            name: zh ? PLANS.starter.nameZh : PLANS.starter.nameEn,
            price: PLANS.starter.priceHkd,
            monthly: PLANS.starter.priceHkd,
            disabled: false,
            current: ent.plan === "starter",
          },
          {
            id: "team",
            name: zh ? PLANS.team.nameZh : PLANS.team.nameEn,
            price: PLANS.team.priceHkd,
            monthly: PLANS.team.priceHkd,
            disabled: false,
            current: ent.plan === "team",
          },
        ]}
        events={events as EventRow[]}
      />
    </div>
  );
}
