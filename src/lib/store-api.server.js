/**
 * Server-only helpers for talking to the existing D'Ah Glow ambassador backend.
 * The store app owns referrals, commissions and Shopify tracking; this app only reads.
 */
export const STORE_API_BASE = "https://glow-functional-style-hub.base44.app";
export const AMBASSADOR_ENDPOINT = `${STORE_API_BASE}/api/ambassador`;

export const ALLOWED_ACTIONS = [
  "me",
  "products",
  "product",
  "create_link",
  "links",
  "stats",
  "payouts",
  "request_payout",
];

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
  return payload;
}

export async function callAmbassador({ token, action, payload = {} }) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(AMBASSADOR_ENDPOINT, {
      method: "POST",
      headers,
      body: JSON.stringify({ action, ...payload }),
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    return {
      status: 0,
      data: {
        success: false,
        code: "NETWORK_ERROR",
        message: "We could not reach the D'Ah Glow ambassador service. Please try again.",
      },
    };
  }

  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    const missing = response.status === 404 || response.status === 405;
    data = {
      success: false,
      code: missing ? "ENDPOINT_UNAVAILABLE" : "BAD_RESPONSE",
      message: missing
        ? "The D'Ah Glow ambassador service is not available right now. Please try again in a few minutes."
        : "The ambassador service returned an unexpected response. Please try again.",
    };
  }
  return { status: response.status, data };
}