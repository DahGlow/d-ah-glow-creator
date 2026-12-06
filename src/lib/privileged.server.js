import { createClient } from "@base44/sdk";
import { env } from "cloudflare:workers";
import { secrets } from "base44:runtime";

/**
 * The workspace access token, from the platform runtime (preview, published app)
 * or from the worker's own environment when the app is deployed to a Cloudflare
 * account of its own.
 */
function resolveToken() {
  const fromRuntime = secrets.get("BASE44_ACCESS_TOKEN");
  if (typeof fromRuntime === "string" && fromRuntime.trim()) return fromRuntime.trim();

  const fromEnv = env.BASE44_ACCESS_TOKEN;
  if (typeof fromEnv === "string" && fromEnv.trim()) return fromEnv.trim();

  return null;
}

/**
 * A client with full access to this app's data.
 *
 * The platform forwards its service token only on platform-proxied calls. A
 * request that reaches the worker directly (the connected custom domain, or a
 * self-hosted deployment) carries none, so `asServiceRole` degrades to the
 * anonymous visitor and the admin-only rules on the creator entities reject
 * every read and write with "Permission denied".
 *
 * The workspace access token belongs to the app owner, so the same rules pass
 * for it. It is used whenever it is available; the platform's service role is
 * the fallback. Server-side only: the token never reaches the browser.
 */
export function serviceClient(context) {
  const base44 = context.getBase44();

  const token = resolveToken();
  const appId = env.VITE_BASE44_APP_ID || import.meta.env.VITE_BASE44_APP_ID;

  if (token && appId) {
    return createClient({ appId, token, serverUrl: "https://base44.app" });
  }

  console.warn(
    "[creator] BASE44_ACCESS_TOKEN is not set in this runtime; falling back to the platform service role.",
  );
  return base44.asServiceRole;
}