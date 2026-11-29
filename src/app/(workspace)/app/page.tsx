import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { activeOrgIdFor, recentActivity, orgNotifications } from "@/lib/data-access";
import { getDb } from "@/lib/db";
import { dict, type Locale } from "@/lib/i18n";
import { entitlementsFor, documentCount, storageUsedBytes } from "@/lib/entitlements";
import { PLANS } from "@/lib/plans";
import { deletionStatus } from "@/lib/org-service";
import { formatDate } from "@/lib/util";
import OnboardingAdvance from "@/components/onboarding-advance";
import CountUp from "@/components/count-up";

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) redirect("/en/signin");
  const locale: Locale = user.locale;
  const t = dict(locale);
  const d = t.app.dashboard;
  const orgId = activeOrgIdFor(user.id);
  if (!orgId) redirect("/app");

  const db = getDb();
  const org = db.prepare("SELECT * FROM organizations WHERE id = ?").get(orgId) as {
    name: string;
    onboarding_step: string;
  };
  const deletion = deletionStatus(orgId);
  const ent = entitlementsFor(orgId);
  if (!ent) redirect("/app");
  const { conversations, documents } = recentActivity(orgId, user.id);
  const notifications = orgNotifications(orgId);
  const processing = documents.filter((d) => ["queued", "processing"].includes(d.state)).length;
  const readyDocs = documentCount(orgId);
  const storage = storageUsedBytes(orgId);
  const zh = locale === "zh-hant";

  const steps = ["naming", "visibility", "upload", "processing", "first_question", "done"];
  const stepIndex = steps.indexOf(org.onboarding_step);
  const stepLabels: Record<string, string> = {
    naming: d.stepNaming,
    visibility: d.stepVisibility,
    upload: d.stepUpload,
    processing: d.stepProcessing,
    first_question: d.stepFirstQuestion,
    done: d.stepDone,
  };

  if (deletion.status === "complete") {
    return (
      <div className="app-page app-page--reading">
        <div className="card app-card max-w-xl">
          <h1 className="app-title">{t.app.settings.deletionComplete}</h1>
          <p className="app-subtitle">{t.footer.entityNote}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-page">
      <header className="app-header">
        <div>
          <h1 className="app-title">{org.name}</h1>
          <p className="app-subtitle">{d.sampleNote}</p>
        </div>
        <Link href="/app/ask" className="btn-primary">{d.goToAsk}</Link>
      </header>

      {deletion.status && (
        <div className="app-notice border-amber-300 bg-amber-50 text-amber-900">
          <p className="font-medium">{t.app.settings.deletionProgressTitle}</p>
          <p className="mt-1">
            {t.app.settings.subscriptionCanceled}: {deletion.progress.subscription_canceled ?? "pending"} · {t.app.settings.contentDeleted}: {deletion.progress.content_deleted ?? "pending"}
          </p>
        </div>
      )}

      {stepIndex < steps.length - 1 && (
        <section className="card app-card mt-8">
          <h2 className="app-section-title">{d.onboardingTitle}</h2>
          <p className="app-meta mt-1">{d.onboardingSubtitle}</p>
          <ol className="mt-6 grid gap-2 md:grid-cols-5">
            {steps.slice(0, 5).map((step, index) => {
              const done = index < stepIndex;
              const current = index === stepIndex;
              return (
                <li
                  key={step}
                  className={`flex min-h-12 items-center gap-3 rounded-lg border px-3 py-2 text-sm ${current ? "border-accent-500 bg-accent-soft text-ink-900" : done ? "border-line bg-paper text-ink-500" : "border-dashed border-line text-ink-500"}`}
                  aria-current={current ? "step" : undefined}
                >
                  <span className="w-5 shrink-0 text-center font-mono text-xs tabular-nums" aria-hidden="true">{index + 1}</span>
                  <span className={done ? "line-through" : undefined}>{stepLabels[step]}</span>
                </li>
              );
            })}
          </ol>
          {org.onboarding_step === "naming" && (
            <OnboardingAdvance locale={locale} step="visibility" label={t.common.continue} />
          )}
          {org.onboarding_step === "visibility" && (
            <div className="mt-4">
              <p className="rounded-lg border border-line bg-paper p-4 text-sm leading-6 text-ink-700">{d.visibilityNote}</p>
              <OnboardingAdvance locale={locale} step="upload" label={d.understand} />
            </div>
          )}
          {org.onboarding_step === "upload" && (
            <Link href="/app/documents" className="btn-primary mt-4">{d.goToDocuments}</Link>
          )}
          {(org.onboarding_step === "processing" || org.onboarding_step === "first_question") && (
            <Link href="/app/ask" className="btn-primary mt-4">{d.goToAsk}</Link>
          )}
        </section>
      )}

      <section className="app-stat-grid" aria-label={d.workspaceStatus}>
        <div className="card app-stat">
          <p className="app-meta">{d.plan}</p>
          <p className="app-stat__value">{zh ? PLANS[ent.plan].nameZh : PLANS[ent.plan].nameEn}</p>
          <p className="app-stat__detail">{t.app.billing.statuses[ent.status]}</p>
        </div>
        <div className="card app-stat">
          <p className="app-meta">{d.answersUsed}</p>
          <p className="app-stat__value"><CountUp value={ent.used} /> <span className="text-lg text-ink-500">/ {ent.allowance}</span></p>
          <p className="app-stat__detail">{t.app.usage.remaining}: {ent.remaining}</p>
        </div>
        <div className="card app-stat">
          <p className="app-meta">{d.documentsReady}</p>
          <p className="app-stat__value"><CountUp value={readyDocs} /></p>
          <p className="app-stat__detail">
            {processing > 0 ? `+${processing} ${t.app.documents.states.processing.toLowerCase()}` : t.app.documents.states.ready}
          </p>
        </div>
        <div className="card app-stat">
          <p className="app-meta">{d.storageUsed}</p>
          <p className="app-stat__value"><CountUp value={Number((storage / 1048576).toFixed(1))} format={(n) => n.toFixed(1)} /> <span className="text-lg text-ink-500">MB</span></p>
          <p className="app-stat__detail">/ {ent.limits.storageMb >= 1024 ? `${ent.limits.storageMb / 1024} GB` : `${ent.limits.storageMb} MB`}</p>
        </div>
      </section>

      <section className="app-dashboard-grid">
        <div className="card app-card">
          <h2 className="app-section-title">{d.recentConversations}</h2>
          {conversations.length === 0 ? (
            <p className="app-empty mt-4">{d.noConversations}</p>
          ) : (
            <ul className="app-list">
              {conversations.map((conversation, index) => (
                <li key={conversation.id}>
                  <Link href={`/app/ask?c=${conversation.id}`} className="app-list__row">
                    <span className="app-list__index" aria-hidden="true">{index + 1}</span>
                    <span className="app-list__title">{conversation.title}</span>
                    <span className="app-list__meta">{formatDate(conversation.updated_at, locale)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card app-card">
          <h2 className="app-section-title">{d.recentDocuments}</h2>
          {documents.length === 0 ? (
            <p className="app-empty mt-4">{d.noDocuments}</p>
          ) : (
            <ul className="app-list">
              {documents.map((doc, index) => (
                <li key={doc.id} className="app-list__row">
                  <span className="app-list__index" aria-hidden="true">{index + 1}</span>
                  <span className="app-list__title">{doc.title}</span>
                  <span className={`status ${doc.state === "ready" ? "status--ready" : doc.state === "failed" ? "status--failed" : "status--pending"}`}>
                    {t.app.documents.states[doc.state as keyof typeof t.app.documents.states] ?? doc.state}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {notifications.length > 0 && (
        <section className="card app-card app-section">
          <h2 className="app-section-title">{d.notifications}</h2>
          <ul className="app-list">
            {notifications.map((notification) => (
              <li key={notification.id} className="border-t border-line py-3 text-sm leading-6 text-ink-700">
                {notification.message}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
