import { createHash } from "node:crypto";
import { NextRequest } from "next/server";
import { ok, fail, rateLimit, clientIp, readJson, sameOrigin } from "@/lib/http";
import { ensureSeeded, getDb } from "@/lib/db";
import { clampString, isEmail, newId, nowIso } from "@/lib/util";
import { track } from "@/lib/audit";
import { isLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

/**
 * Contact form (PRD §8.4): stores the enquiry with a reference number.
 * Idempotency: the client sends one stable key per form session and reuses
 * it across retries; the reference is derived deterministically from that
 * key, so a retried submission maps onto the already-stored enquiry and
 * returns its original reference instead of creating a duplicate row.
 */
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return fail("forbidden", 403);
  await ensureSeeded();
  if (!rateLimit(`lead:${clientIp(req)}`, 8, 3_600_000)) return fail("rate_limited", 429);

  const body = await readJson<Record<string, unknown>>(req);
  const name = clampString(body?.name, 120);
  const email = clampString(body?.email, 200).toLowerCase();
  const orgName = clampString(body?.orgName, 160);
  const enquiryType = clampString(body?.enquiryType, 60);
  const message = clampString(body?.message, 4000);
  if (!name || !isEmail(email) || !enquiryType || !message) return fail("bad_request", 400);

  const idempotencyKey = clampString(body?.idempotencyKey, 64);
  const reference = idempotencyKey
    ? `SG-${createHash("sha256").update(idempotencyKey).digest("base64url").slice(0, 10).toUpperCase()}`
    : `SG-${newId("").slice(0, 6).toUpperCase()}`;

  const result = getDb()
    .prepare(
      `INSERT OR IGNORE INTO leads (id, reference, name, email, org_name, enquiry_type, message, team_size, doc_volume,
         marketing_consent, locale, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)`
    )
    .run(
      newId("lead"),
      reference,
      name,
      email,
      orgName,
      enquiryType,
      message,
      clampString(body?.teamSize, 40) || null,
      clampString(body?.docVolume, 40) || null,
      body?.marketingConsent ? 1 : 0,
      isLocale(String(body?.locale ?? "")) ? String(body?.locale) : "en",
      nowIso()
    );
  if (result.changes === 0) {
    // The idempotency key was already accepted: answer with the stored
    // enquiry's reference rather than a fresh row.
    const stored = getDb()
      .prepare("SELECT reference FROM leads WHERE reference = ?")
      .get(reference) as { reference: string } | undefined;
    return ok({ reference: stored?.reference ?? reference });
  }
  // Analytics hygiene (PRD): only the enquiry type is tracked — never the
  // message, name, email, or any other personal form content.
  track("lead_submitted", { props: { type: enquiryType } });
  return ok({ reference });
}
