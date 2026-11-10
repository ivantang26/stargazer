"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { dict, type Locale } from "@/lib/i18n";

/** First-run workspace creation (PRD §9.2): name it and the trial starts. */
export default function CreateWorkspace({ locale }: { locale: Locale }) {
  const t = dict(locale);
  const router = useRouter();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // The gold dialog on the homepage may have carried a typed name and
  // language through sign-up; pick them up here.
  useEffect(() => {
    try {
      const carried = sessionStorage.getItem("sg_ws_name");
      const carriedLocale = sessionStorage.getItem("sg_ws_locale");
      if (carried) setName(carried);
      if (carriedLocale && carriedLocale !== locale) {
        sessionStorage.removeItem("sg_ws_locale");
        router.push(`/${carriedLocale}/verify`);
        router.refresh();
      }
    } catch {
      // storage unavailable
    }
  }, [locale, router]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    setError("");
    const res = await fetch("/api/orgs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    const data = (await res.json()) as { ok: boolean; error?: string };
    setBusy(false);
    if (!data.ok) {
      setError(data.error ?? "conflict");
      return;
    }
    router.refresh();
  }

  return (
    <div className="app-page app-page--reading">
      <header className="app-header">
        <div>
          <h1 className="app-title">{t.app.dashboard.onboardingTitle}</h1>
          <p className="app-subtitle">{t.pricing.planTrialNote}</p>
        </div>
      </header>
      <form onSubmit={create} className="card app-card mt-8 max-w-xl space-y-5">
        <div>
          <label htmlFor="ws-name" className="label">{t.app.dashboard.stepNaming}</label>
          <input
            id="ws-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input"
            maxLength={120}
            placeholder={locale === "zh-hant" ? "例如：星光貿易" : "e.g. Northlight Trading"}
            required
          />
        </div>
        <p className="app-notice">{t.pricing.planTrialTagline}</p>
        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {(t.errors as Record<string, string>)[error] ?? t.errors.bad_request}
          </p>
        )}
        <button type="submit" disabled={busy || !name.trim()} className="btn-primary w-full">
          {busy ? t.common.loading : t.common.continue}
        </button>
      </form>
    </div>
  );
}
