import { redirect } from "next/navigation";
import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { activeOrgIdFor, userWorkspaces } from "@/lib/data-access";
import { getDb } from "@/lib/db";
import { dict, type Locale } from "@/lib/i18n";
import { getSetting } from "@/lib/db";
import { formatDate } from "@/lib/util";
import AdminControls from "@/components/admin-controls";

/**
 * Platform administration (PRD §13). Support sees organization status, plan,
 * and processing errors — never prompts or file contents. Content editing and
 * the lead queue share the tab strip.
 */
export default async function AdminPage({
  searchParams,
}: {
  searchParams: { tab?: string };
}) {
  const user = await currentUser();
  if (!user) redirect("/en/signin");
  if (!user.isStaff) redirect("/app");
  const locale: Locale = user.locale;
  const t = dict(locale);
  const db = getDb();
  const tab = ["leads", "orgs", "content", "flags"].includes(searchParams.tab ?? "")
    ? searchParams.tab!
    : "leads";

  const leads = db
    .prepare("SELECT * FROM leads ORDER BY created_at DESC LIMIT 50")
    .all() as Array<{
    id: string;
    reference: string;
    name: string;
    email: string;
    org_name: string;
    enquiry_type: string;
    message: string;
    team_size: string | null;
    doc_volume: string | null;
    marketing_consent: number;
    locale: string;
    status: string;
    created_at: string;
  }>;

  const orgs = db
    .prepare(
      `SELECT o.id, o.name, o.deletion_status, s.plan_id, s.status AS sub_status,
        (SELECT COUNT(*) FROM documents WHERE org_id = o.id AND deleted_at IS NULL) AS docs,
        (SELECT COUNT(*) FROM memberships WHERE org_id = o.id) AS members
       FROM organizations o LEFT JOIN subscriptions s ON s.org_id = o.id
       WHERE o.id NOT IN (SELECT org_id FROM memberships WHERE 0) AND o.id != '00000000-demo-0000-0000-000000000001'
       ORDER BY o.created_at DESC LIMIT 50`
    )
    .all() as Array<{
    id: string;
    name: string;
    deletion_status: string | null;
    plan_id: string | null;
    sub_status: string | null;
    docs: number;
    members: number;
  }>;

  const content = db
    .prepare("SELECT id, locale, slug, type, title, status, revision, published_at FROM content_entries ORDER BY locale, slug LIMIT 100")
    .all() as Array<{
    id: string;
    locale: string;
    slug: string;
    type: string;
    title: string;
    status: string;
    revision: number;
    published_at: string | null;
  }>;

  void activeOrgIdFor(user.id);
  void userWorkspaces(user.id);

  return (
    <div className="app-page">
      <header className="app-header">
        <div>
          <h1 className="app-title">{t.app.admin.title}</h1>
          <p className="app-subtitle">{t.app.admin.subtitle}</p>
        </div>
      </header>

      <nav className="app-tabs" aria-label="Admin">
        {(
          [
            ["leads", t.app.admin.tabLeads],
            ["orgs", t.app.admin.tabOrgs],
            ["content", t.app.admin.tabContent],
            ["flags", t.app.admin.tabFlags],
          ] as Array<[string, string]>
        ).map(([id, label]) => (
          <Link
            key={id}
            href={`/app/admin?tab=${id}`}
            className="app-tab"
            aria-current={tab === id ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
        <Link href="/dev/outbox" className="app-tab">
          {t.app.admin.tabOutbox}
        </Link>
      </nav>

      {tab === "leads" && (
        <section className="app-section space-y-4">
          {leads.length === 0 && <p className="app-empty">{t.app.admin.noRecords}</p>}
          {leads.map((lead) => (
            <article key={lead.id} className="card app-card">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h2 className="text-sm font-medium text-ink-900">{lead.reference} · {lead.name}</h2>
                    <span className={`status ${lead.status === "qualified" ? "status--ready" : lead.status === "declined" ? "status--failed" : lead.status === "closed" || lead.status === "new" ? "status--neutral" : "status--pending"}`}>
                      {lead.status}
                    </span>
                  </div>
                  <p className="app-meta mt-1">
                    {lead.email} · {lead.org_name || "—"} · {lead.enquiry_type} · {formatDate(lead.created_at, locale)}
                    {lead.team_size ? ` · ${lead.team_size}` : ""}{lead.doc_volume ? ` · ${lead.doc_volume}` : ""}
                  </p>
                </div>
                <AdminControls
                  kind="lead"
                  targetId={lead.id}
                  current={lead.status}
                  options={["new", "assigned", "contacted", "qualified", "closed", "declined"]}
                />
              </div>
              <p className="mt-4 rounded-lg bg-paper px-4 py-3 text-sm leading-6 text-ink-700">{lead.message}</p>
              <p className="app-meta mt-2">{t.app.admin.leadConsent}: {String(Boolean(lead.marketing_consent))}</p>
            </article>
          ))}
        </section>
      )}

      {tab === "orgs" && (
        <section className="card app-section overflow-x-auto">
          <table className="app-table">
            <caption className="sr-only">{t.app.admin.tabOrgs}</caption>
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">{t.app.sidebar.workspaceLabel}</th>
                <th scope="col">{t.app.admin.orgPlan}</th>
                <th scope="col">{t.app.admin.orgStatus}</th>
                <th scope="col">{t.app.admin.orgDocs}</th>
                <th scope="col">{t.app.admin.orgMembers}</th>
              </tr>
            </thead>
            <tbody>
              {orgs.map((o) => (
                <tr key={o.id}>
                  <td className="font-mono text-xs">{o.id.slice(0, 12)}…</td>
                  <td className="font-medium text-ink-900">{o.name}{o.deletion_status ? ` (${o.deletion_status})` : ""}</td>
                  <td>{o.plan_id ?? "—"}</td>
                  <td>{o.sub_status ?? "—"}</td>
                  <td className="tabular-nums">{o.docs}</td>
                  <td className="tabular-nums">{o.members}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {tab === "content" && (
        <section className="card app-section overflow-x-auto">
          <table className="app-table">
            <caption className="sr-only">{t.app.admin.tabContent}</caption>
            <thead>
              <tr>
                <th scope="col">{t.app.admin.contentLocale}</th>
                <th scope="col">{t.app.admin.contentType}</th>
                <th scope="col">Slug</th>
                <th scope="col">Title</th>
                <th scope="col">{t.app.admin.contentStatus}</th>
                <th scope="col">r</th>
              </tr>
            </thead>
            <tbody>
              {content.map((c) => (
                <tr key={c.id}>
                  <td>{c.locale}</td>
                  <td>{c.type}</td>
                  <td className="font-mono text-xs">{c.slug}</td>
                  <td className="font-medium text-ink-900">{c.title}</td>
                  <td>{c.status}</td>
                  <td className="tabular-nums">{c.revision}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {tab === "flags" && (
        <section className="card app-card app-section">
          <h2 className="app-section-title">{t.app.admin.flagsTitle}</h2>
          <p className="mt-1 text-sm text-ink-700">{t.app.admin.flagsBody}</p>
          <div className="mt-4 space-y-4">
            {(
              [
                ["generation_enabled", t.app.admin.generationEnabled],
                ["demo_enabled", t.app.admin.demoEnabled],
              ] as Array<[string, string]>
            ).map(([key, label]) => (
              <div key={key} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line bg-paper px-4 py-3">
                <span className="text-sm font-medium text-ink-900">{label}</span>
                <AdminControls
                  kind="flag"
                  targetId={key}
                  current={getSetting(key, "true")}
                  options={["true", "false"]}
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
