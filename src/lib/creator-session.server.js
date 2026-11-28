/**
 * Server-only creator session helpers: opaque HttpOnly cookie, hashed server-side.
 */
export const SESSION_COOKIE = "dg_creator_session";
export const SESSION_TTL_REMEMBERED = 60 * 60 * 24 * 30;
export const SESSION_TTL_DEFAULT = 60 * 60 * 12;

export function parseCookies(request) {
  const header = request.headers.get("cookie") || "";
  const cookies = {};
  header.split(";").forEach((part) => {
    const index = part.indexOf("=");
    if (index === -1) return;
    const name = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (name) cookies[name] = decodeURIComponent(value);
  });
  return cookies;
}

export function isSecureRequest(request) {
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return true;
  }
}

export function sessionCookie(request, value, maxAge) {
  // The portal is served over https and also runs inside the builder preview
  // iframe, which is a cross-site context: a SameSite=Lax cookie is stored but
  // never sent back there, so every request looked signed out. SameSite=None
  // with Secure keeps the session working in the preview and on the live site.
  return `${SESSION_COOKIE}=${value}; Path=/; HttpOnly; SameSite=None; Secure; Max-Age=${maxAge}`;
}

export function clearedSessionCookie(request) {
  return sessionCookie(request, "", 0);
}

export function randomHex(bytes = 32) {
  const array = new Uint8Array(bytes);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function sha256(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function asList(result) {
  if (Array.isArray(result)) return result;
  if (result && Array.isArray(result.items)) return result.items;
  return [];
}

export async function readSession(request, base44) {
  const raw = parseCookies(request)[SESSION_COOKIE];
  if (!raw) return null;

  const service = base44.asServiceRole;
  const hash = await sha256(raw);
  const rows = asList(await service.entities.CreatorSession.filter({ session_hash: hash }, { limit: 1 }));
  const session = rows[0];
  if (!session) return null;

  if (new Date(session.expires_at).getTime() < Date.now()) {
    await service.entities.CreatorSession.delete(session.id).catch(() => {});
    return null;
  }
  return session;
}

export async function findAccess(service, email) {
  const rows = asList(await service.entities.CreatorAccess.filter({ email }, { limit: 1 }));
  return rows[0] || null;
}