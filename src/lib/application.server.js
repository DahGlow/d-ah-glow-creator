/**
 * Server-only helpers for the ambassador application flow on /become-ambassador.
 * The applicant is anonymous: an HttpOnly cookie holds an opaque token, and only
 * its SHA-256 hash is stored on the application record.
 */
import { asList, parseCookies, randomHex, sha256 } from "@/lib/creator-session.server";

export const APPLY_COOKIE = "dg_apply";
export const APPLY_TTL_SECONDS = 60 * 60 * 24 * 7;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const REVIEW_HOURS = 48;

export function applyCookie(request, value, maxAge) {
  // SameSite=None + Secure so the applicant cookie survives the preview iframe,
  // where a Lax cookie is never sent back.
  return `${APPLY_COOKIE}=${value}; Path=/; HttpOnly; SameSite=None; Secure; Max-Age=${maxAge}`;
}

export function clearedApplyCookie(request) {
  return applyCookie(request, "", 0);
}

export function readApplyToken(request) {
  return parseCookies(request)[APPLY_COOKIE] || "";
}

export function clean(value, max) {
  return String(value ?? "").trim().slice(0, max);
}

export async function findApplicationByEmail(service, email) {
  const rows = asList(await service.entities.AmbassadorApplication.filter({ email }, { limit: 1 }));
  return rows[0] || null;
}

export async function findApplicationByToken(service, rawToken) {
  if (!rawToken) return null;
  const rows = asList(
    await service.entities.AmbassadorApplication.filter(
      { apply_token_hash: await sha256(rawToken) },
      { limit: 1 }
    )
  );
  const application = rows[0];
  if (!application) return null;
  if (
    application.apply_token_expires_at &&
    new Date(application.apply_token_expires_at).getTime() < Date.now()
  ) {
    return null;
  }
  return application;
}

export async function readApplication(request, service) {
  return findApplicationByToken(service, readApplyToken(request));
}

/** Issues a fresh application cookie token for an existing record and returns the raw value. */
export async function issueApplyToken(service, applicationId) {
  const raw = randomHex(32);
  await service.entities.AmbassadorApplication.update(applicationId, {
    apply_token_hash: await sha256(raw),
    apply_token_expires_at: new Date(Date.now() + APPLY_TTL_SECONDS * 1000).toISOString(),
    email_verified: true,
  });
  return raw;
}

export function applicationStatusPayload(application) {
  const submitted = application.submitted_at ? new Date(application.submitted_at).getTime() : null;
  return {
    has_application: true,
    status: application.status,
    email: application.email,
    first_name: application.first_name || "",
    submitted_at: application.submitted_at || null,
    decision_due_at: submitted ? new Date(submitted + REVIEW_HOURS * 3600000).toISOString() : null,
    note: application.status === "rejected" ? application.reviewer_note || null : null,
  };
}