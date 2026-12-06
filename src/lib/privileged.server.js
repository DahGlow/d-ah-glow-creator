import { createClient } from "@base44/sdk";
import { env } from "cloudflare:workers";
import { secrets } from "base44:runtime";

/**
 * A client with full access to this app's data.
 *
 * The platform forwards its service token only on platform-proxied calls. A
 * browser request that reaches this app's own worker directly (for example
 * through the connected custom domain) carries none, so `asServiceRole` quietly
 * falls back to the anonymous visitor and the admin-only rules on the creator
 * entities reject every read and write. In that case the workspace access token
 * is used instead: it belongs to the app owner, so the same rules pass.
 *
 * Server-side only. The token is never returned to the browser.
 */
export function serviceClient(context) {
  const base44 = context.getBase44();
  if (context.serviceRoleAvailable !== false) return base44.asServiceRole;

  const token = secrets.get("BASE44_ACCESS_TOKEN");
  const appId = env.VITE_BASE44_APP_ID;
  if (!token || !appId) return base44.asServiceRole;

  return createClient({ appId, token, serverUrl: "https://base44.app" });
}