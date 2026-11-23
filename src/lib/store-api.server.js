/**
 * Server-only helpers for talking to the existing D'Ah Glow ambassador backend.
 * The store app owns referrals, commissions and Shopify tracking; this app only reads.
 *
 * STORE_API_BASE is the store app itself (the same app served on fr.dahglow.com,
 * verified 2026-11-23). AMBASSADOR_ENDPOINT is the server route the store app must
 * deploy: as of that date it answers 404 (its HTML shell) for every action, so the
 * route is not deployed yet. Nothing here simulates a successful verification.
 */
export const STORE_API_BASE = "https://glow-functional-style-hub.base44.app";
export const AMBASSADOR_ENDPOINT = `${STORE_API_BASE}/api/ambassador`;

export const ALLOWED_ACTIONS = [
  "me",
  "products",
  "product",
  "create_link",
  "links",
  "delete_link",
  "stats",
  "commissions",
  "payouts",
  "request_payout",
  "update_profile",
];

const PROFILE_FIELDS = {
  display_name: 120,
  phone: 40,
  email: 160,
  country: 80,
  instagram: 80,
  tiktok: 80,
  post_channels: 200,
};

export function pickPayload(action, body) {
  const payload = {};
  if (body?.product_url) payload.product_url = String(body.product_url).slice(0, 600);
  if (action === "request_payout") {
    if (body?.amount !== undefined && body?.amount !== null && body?.amount !== "") {
      const amount = Number(body.amount);
      if (Number.isFinite(amount)) payload.amount = amount;
    }
    if (body?.method) payload.method = String(body.method).slice(0, 40);
    if (body?.notes) payload.notes = String(body.notes).slice(0, 500);
  }
  if (action === "delete_link") {
    if (body?.link_id) payload.link_id = String(body.link_id).slice(0, 120);
    if (body?.product_handle) payload.product_handle = String(body.product_handle).slice(0, 200);
  }
  if (action === "update_profile") {
    for (const [key, max] of Object.entries(PROFILE_FIELDS)) {
      if (body?.[key] !== undefined && body?.[key] !== null) {
        payload[key] = String(body[key]).slice(0, max);
      }
    }
  }
  return payload;
}

const FAILURE_MESSAGES = {
  TIMEOUT: "The D'Ah Glow ambassador service did not answer in time. Please try again.",
  NETWORK_ERROR: "We could not connect to the D'Ah Glow ambassador service. Please try again.",
  ENDPOINT_UNAVAILABLE: "The D'Ah Glow ambassador service is not available right now.",
  BAD_RESPONSE: "The D'Ah Glow ambassador service returned an unexpected response.",
  UNAUTHORIZED: "The ambassador service rejected the access token.",
};

/**
 * Server-side only. Records the real transport failure (exception name and
 * message, status, duration) for the Logs page. Never logs the ambassador
 * token, the request body or the response body.
 */
function logFailure({ action, code, status, contentType, duration, error }) {
  console.error(
    `[ambassador] ${code} ${AMBASSADOR_ENDPOINT}`,
    JSON.stringify({
      action,
      http_status: status,
      content_type: contentType || null,
      duration_ms: duration,
      error_name: error?.name || null,
      error_message: error?.message || null,
    })
  );
}

export async function callAmbassador({ token, action, payload = {} }) {
  // No Accept header: the store's SPA host answers an unmatched path with its HTML
  // not-found page (404), while an application/json Accept gets a 406 "Only HTML
  // requests are supported here" from the same host. Both mean the route is missing.
  const headers = { "Content-Type": "application/json" };
  // The store API expects the ambassador's own token as a Bearer credential.
  if (token) headers.Authorization = `Bearer ${token}`;

  const started = Date.now();
  let response;

  try {
    response = await fetch(AMBASSADOR_ENDPOINT, {
      method: "POST",
      headers,
      body: JSON.stringify({ action, ...payload }),
      signal: AbortSignal.timeout(15000),
    });
  } catch (error) {
    const timedOut = error?.name === "TimeoutError" || error?.name === "AbortError";
    const code = timedOut ? "TIMEOUT" : "NETWORK_ERROR";
    logFailure({ action, code, status: 0, duration: Date.now() - started, error });
    return { status: 0, data: { success: false, code, message: FAILURE_MESSAGES[code] } };
  }

  const duration = Date.now() - started;
  const contentType = response.headers.get("content-type") || "";
  const text = await response.text();

  let data = null;
  try {
    data = JSON.parse(text);
  } catch {
    data = null;
  }
  const isJsonObject = data !== null && typeof data === "object" && !Array.isArray(data);

  // 404/405/406/415: the route is not deployed on the store app. The store answers
  // with its HTML shell for unknown paths, a JSON "not found" for unknown backend
  // functions, and "Only HTML requests are supported here" when asked for JSON.
  if (
    response.status === 404 ||
    response.status === 405 ||
    response.status === 406 ||
    response.status === 415
  ) {
    logFailure({ action, code: "ENDPOINT_UNAVAILABLE", status: response.status, contentType, duration });
    return {
      status: response.status,
      data: {
        success: false,
        code: "ENDPOINT_UNAVAILABLE",
        message: FAILURE_MESSAGES.ENDPOINT_UNAVAILABLE,
      },
    };
  }

  if (!isJsonObject) {
    logFailure({ action, code: "BAD_RESPONSE", status: response.status, contentType, duration });
    return {
      status: response.status,
      data: { success: false, code: "BAD_RESPONSE", message: FAILURE_MESSAGES.BAD_RESPONSE },
    };
  }

  if (response.status === 401 || data.code === "UNAUTHORIZED") {
    logFailure({ action, code: "UNAUTHORIZED", status: response.status, contentType, duration });
    return {
      status: response.status || 401,
      data: {
        success: false,
        ...data,
        code: "UNAUTHORIZED",
        message: data.message || FAILURE_MESSAGES.UNAUTHORIZED,
      },
    };
  }

  // A business error from the store (AMBASSADOR_NOT_ACTIVE, PRODUCT_NOT_ELIGIBLE,
  // PAYOUT_PENDING, ...) keeps the store's own code and message.
  if (data.success === true || typeof data.code === "string") {
    return { status: response.status, data };
  }

  if (response.status >= 500) {
    logFailure({ action, code: "BAD_RESPONSE", status: response.status, contentType, duration });
    return {
      status: response.status,
      data: {
        success: false,
        code: "BAD_RESPONSE",
        message: data.message || FAILURE_MESSAGES.BAD_RESPONSE,
      },
    };
  }

  return { status: response.status, data };
}