import { redirect } from "next/navigation";
import { requireOrgContext } from "@/lib/data-access";
import { currentUser } from "@/lib/auth";
import { dict, type Locale } from "@/lib/i18n";
import { getDb } from "@/lib/db";
import { formatDateTime, pct } from "@/lib/util";
import CountUp from "@/components/count-up";

export default async function UsagePage() {
  const guard = await requireOrgContext("member");
  if (!guard.ok) redirect("/app");
  const { ctx } = guard;
  const user = await currentUser();
  const locale: Locale = user?.locale ?? "en";
  const t = dict(locale);
  const u = t.app.usage;
  const ent = ctx.entitlements;

  const ledger = getDb()
    .prepare(
      `SELECT request_id, state, reason, created_at FROM usage_reservations
       WHERE org_id = ? AND is_demo = 0 ORDER BY created_at DESC LIMIT 25`
    )
    .all(ctx.orgId) as Array<{ request_id: string; state: string; reason: string | null; created_at: string }>;

  const inFlight = getDb()
    .prepare("SELECT COUNT(*) AS n FROM usage_reservations WHERE org_id = ? AND state = 'reserved' AND is_demo = 0")
    .get(ctx.orgId) as { n: number };

  const csvRows = [
    "request_id,state,reason,created_at",
    ...ledger.map((r) => `${r.request_id},${r.state},${(r.reason ?? "").replace(/,/g, ";")},${r.created_at}`),
  ].join("\n");

  const stateLabels = u.states as Record<string, string>;

  return (
    <div className="app-page">
      <header className="app-header">
        <div>
          <h1 className="app-title">{u.title}</h1>
          <p className="app-subtitle">{u.subtitle}</p>
        </div>
      </header>

      <div className="usage-overview">
        <section className="card app-card">
          <h2 className="app-section-title">{u.allowanceTitle}</h2>
          <p className="usage-figure">
            <CountUp value={ent.used} />
            <span className="text-xl text-ink-500"> / {ent.allowance}</span>
          </p>
          <div className="app-progress" role="progressbar" aria-valuenow={pct(ent.used, ent.allowance)} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${pct(ent.used, ent.allowance)}%` }} />
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            <div><dt className="app-meta">{u.used}</dt><dd className="mt-1 font-medium tabular-nums text-ink-900">{ent.used}</dd></div>
            <div><dt className="app-meta">{u.reserved}</dt><dd className="mt-1 font-medium tabular-nums text-ink-900">{ent.reserved}</dd></div>
            <div><dt className="app-meta">{u.remaining}</dt><dd className="mt-1 font-medium tabular-nums text-ink-900">{ent.remaining}</dd></div>
            <div><dt className="app-meta">{u.resetDate}</dt><dd className="mt-1 font-medium text-ink-900">{ent.resetDate ? ent.resetDate.slice(0, 10) : "—"}</dd></div>
          </dl>
        </section>

        <section className="card app-card">
          <h2 className="app-section-title">{u.concurrencyTitle}</h2>
          <p className="usage-figure"><CountUp value={inFlight.n} /><span className="text-xl text-ink-500"> / {ent.limits.concurrency}</span></p>
          <p className="app-meta mt-2">
            {u.concurrencyUsed} · {t.pricing.concurrencyLabel}
          </p>
        </section>
      </div>

      <section className="card app-card mt-6">
        <h2 className="app-section-title">{u.ledgerTitle}</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="app-table">
            <thead>
              <tr>
                <th>{u.ledgerRequest}</th>
                <th>{u.ledgerState}</th>
                <th>{u.ledgerReason}</th>
                <th>{u.ledgerWhen}</th>
              </tr>
            </thead>
            <tbody>
              {ledger.length === 0 && (
                <tr><td colSpan={4} className="text-center text-ink-500">{t.app.admin.noRecords}</td></tr>
              )}
              {ledger.map((r) => (
                <tr key={r.request_id}>
                  <td className="font-mono text-xs">{r.request_id.slice(0, 14)}…</td>
                  <td>
                    <span className={r.state === "settled" ? "status status--ready" : r.state === "released" ? "status status--neutral" : "status status--pending"}>
                      {stateLabels[r.state] ?? r.state}
                    </span>
                  </td>
                  <td className="app-meta">{r.reason ?? "—"}</td>
                  <td className="app-meta whitespace-nowrap">{formatDateTime(r.created_at, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <a
          href={`data:text/csv;charset=utf-8,${encodeURIComponent(csvRows)}`}
          download="stargazer-usage-ledger.csv"
          className="btn-secondary mt-5"
        >
          {u.exportCta}
        </a>
      </section>

      <section className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="card app-card">
          <h2 className="app-section-title">{u.definitionTitle}</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-700">{u.definitionBody}</p>
        </div>
        <div className="card app-card">
          <h2 className="app-section-title">{u.costTitle}</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-700">{u.costBody}</p>
        </div>
      </section>
    </div>
  );
}
