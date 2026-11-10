"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { dict, type Locale } from "@/lib/i18n";

export interface MemberRow {
  id: string;
  email: string;
  name: string;
  role: "owner" | "admin" | "member";
  verified: boolean;
}
export interface InviteRow {
  id: string;
  email: string;
  role: string;
  expires_at: string;
  accepted_at: string | null;
}

export default function TeamClient({
  locale,
  members,
  invitations,
  seats,
  seatLimit,
  myRole,
  myUserId,
  ownerId,
}: {
  locale: Locale;
  members: MemberRow[];
  invitations: InviteRow[];
  seats: number;
  seatLimit: number;
  myRole: "owner" | "admin" | "member";
  myUserId: string;
  ownerId: string;
}) {
  const t = dict(locale);
  const tm = t.app.team;
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"member" | "admin">("member");
  const [notice, setNotice] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferTo, setTransferTo] = useState("");
  const [transferPw, setTransferPw] = useState("");

  async function call(body: Record<string, unknown>, okText: string) {
    const res = await fetch("/api/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json()) as { ok: boolean; error?: string };
    if (!data.ok) {
      setNotice({ kind: "err", text: (t.errors as Record<string, string>)[data.error ?? ""] ?? t.errors.bad_request });
      return false;
    }
    setNotice({ kind: "ok", text: okText });
    router.refresh();
    return true;
  }

  const seatsFull = seats >= seatLimit;
  const isExpired = (iso: string) => new Date(iso).getTime() < Date.now();

  return (
    <div className="app-page app-page--reading">
      <header className="app-header">
        <div>
          <h1 className="app-title">{tm.title}</h1>
          <p className="app-subtitle">{tm.subtitle}</p>
        </div>
      </header>

      <section className="card app-card">
        <p className="text-sm text-ink-700">
          {tm.seatsUsed}: <span className="font-medium tabular-nums text-ink-900">{seats} / {seatLimit}</span>{" "}
          <span className="app-meta">({tm.seatLimit})</span>
        </p>
        <div className="app-progress">
          <span style={{ width: `${Math.min(100, (seats / Math.max(1, seatLimit)) * 100)}%` }} />
        </div>
        {seatsFull && (
          <p className="app-notice border-amber-300 bg-amber-50 text-amber-900">
            {tm.seatsFullTitle} — {tm.seatsFullBody}{" "}
            <Link href="/app/billing" className="font-medium underline underline-offset-4">{t.app.ask.upgradeCta}</Link>
          </p>
        )}
      </section>

      {notice && (
        <p className={`app-notice ${notice.kind === "ok" ? "text-ink-700" : "border-red-200 bg-red-50 text-red-700"}`} role="status">
          {notice.text}
        </p>
      )}

      {myRole !== "member" && (
        <section className="card app-card app-section">
          <h2 className="app-section-title">{tm.inviteTitle}</h2>
          {myRole === "admin" && <p className="app-meta mt-1">{tm.adminNote}</p>}
          <form
            className="mt-4 flex flex-wrap items-end gap-3"
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await call({ action: "invite", email, role }, t.common.changesSaved);
              if (ok) setEmail("");
            }}
          >
            <div className="min-w-[220px] flex-1">
              <label htmlFor="invite-email" className="label">{tm.inviteEmail}</label>
              <input id="invite-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
            </div>
            <div>
              <label htmlFor="invite-role" className="label">{tm.inviteRole}</label>
              <select
                id="invite-role"
                value={role}
                onChange={(e) => setRole(e.target.value as "member" | "admin")}
                disabled={myRole === "admin"}
                className="input"
              >
                <option value="member">{tm.roleMember}</option>
                <option value="admin" disabled={myRole === "admin"}>{tm.roleAdmin}</option>
              </select>
            </div>
            <button type="submit" disabled={seatsFull} className="btn-primary">{tm.inviteCta}</button>
          </form>
          <p className="app-meta mt-4">{t.auth.devNote}</p>
        </section>
      )}

      <section className="card app-card app-section">
        <h2 className="app-section-title">{tm.membersTitle}</h2>
        <ul className="mt-4 divide-y divide-line">
          {members.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="min-w-0">
                <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm font-medium text-ink-900">
                  <span className="truncate">{m.name || m.email}</span>
                  <span className="app-meta font-normal">
                    {m.role === "owner" ? tm.roleOwner : m.role === "admin" ? tm.roleAdmin : tm.roleMember}
                  </span>
                </p>
                <div className="app-meta mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="truncate">{m.email}</span>
                  <span aria-hidden="true">·</span>
                  <span className={`status ${m.verified ? "status--ready" : "status--neutral"}`}>
                    {m.verified ? tm.verified : tm.unverified}
                  </span>
                </div>
              </div>
              {myRole !== "member" && m.id !== myUserId && m.role !== "owner" && (myRole === "owner" || m.role === "member") && (
                <div className="flex flex-wrap gap-2">
                  {myRole === "owner" && (
                    <button
                      className="btn-ghost text-xs"
                      onClick={() => {
                        const nextRole = m.role === "admin" ? "member" : "admin";
                        void call({ action: "set_role", memberUserId: m.id, role: nextRole }, t.common.changesSaved);
                      }}
                    >
                      {m.role === "admin" ? tm.roleMember : tm.roleAdmin}
                    </button>
                  )}
                  <button
                    className="btn-danger text-xs"
                    onClick={() => {
                      if (confirm(tm.removeConfirm)) void call({ action: "remove_member", memberUserId: m.id }, t.common.changesSaved);
                    }}
                  >
                    {tm.removeMember}
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      {invitations.length > 0 && (
        <section className="card app-card app-section">
          <h2 className="app-section-title">{tm.invitationsTitle}</h2>
          <ul className="mt-4 divide-y divide-line">
            {invitations.map((inv) => {
              const expired = !inv.accepted_at && isExpired(inv.expires_at);
              return (
                <li key={inv.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink-900">{inv.email}</p>
                    <div className="app-meta mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className={`status ${inv.accepted_at ? "status--ready" : expired ? "status--neutral" : "status--pending"}`}>
                        {inv.accepted_at
                          ? tm.inviteAccepted
                          : expired
                            ? tm.inviteExpired
                            : `${tm.invitePending} ${new Date(inv.expires_at).toLocaleDateString(locale === "zh-hant" ? "zh-Hant-HK" : "en-HK")}`}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{inv.role === "admin" ? tm.roleAdmin : tm.roleMember}</span>
                    </div>
                  </div>
                  {!inv.accepted_at && !expired && myRole !== "member" && (
                    <button className="btn-ghost text-xs text-red-700" onClick={() => void call({ action: "revoke_invitation", invitationId: inv.id }, t.common.changesSaved)}>
                      {tm.revokeInvite}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {myRole === "owner" && members.length > 1 && (
        <section className="card app-card app-section">
          <h2 className="app-section-title">{tm.transfer}</h2>
          <p className="app-meta mt-1">{tm.transferNote}</p>
          {transferOpen ? (
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="tr-to" className="label">{tm.inviteEmail}</label>
                <select id="tr-to" value={transferTo} onChange={(e) => setTransferTo(e.target.value)} className="input">
                  <option value="">-</option>
                  {members.filter((m) => m.id !== myUserId && m.verified).map((m) => (
                    <option key={m.id} value={m.id}>{m.email}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="tr-pw" className="label">{t.app.settings.deletePasswordLabel}</label>
                <input id="tr-pw" type="password" value={transferPw} onChange={(e) => setTransferPw(e.target.value)} className="input" autoComplete="current-password" />
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  className="btn-primary"
                  disabled={!transferTo || !transferPw}
                  onClick={async () => {
                    const ok = await call({ action: "transfer_ownership", toUserId: transferTo, password: transferPw }, t.common.changesSaved);
                    if (ok) {
                      setTransferOpen(false);
                      setTransferPw("");
                    }
                  }}
                >
                  {tm.transferCta}
                </button>
                <button className="btn-secondary" onClick={() => setTransferOpen(false)}>{t.common.cancel}</button>
              </div>
            </div>
          ) : (
            <button className="btn-secondary mt-4" onClick={() => setTransferOpen(true)}>{tm.transferCta}</button>
          )}
        </section>
      )}
      <p className="app-meta mt-6 font-mono">owner: {ownerId.slice(0, 8)}</p>
    </div>
  );
}
