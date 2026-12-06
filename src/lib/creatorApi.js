const ERROR_COPY = {
  UNAUTHORIZED: "Your session expired. Please sign in again.",
  AMBASSADOR_NOT_ACTIVE: "Your D'Ah Glow Ambassador account is not activated.",
  AMBASSADOR_SUSPENDED: "Your ambassador account is suspended. Contact your manager.",
  PRODUCT_NOT_ELIGIBLE: "This product is not eligible for ambassador links right now.",
  PRODUCT_NOT_FOUND: "We could not find that product on D'Ah Glow.",
  INVALID_URL: "Paste a D'Ah Glow product link, for example https://fr.dahglow.com/products/...",
  PAYOUT_PENDING: "You already have a payout request open.",
  AMOUNT_TOO_HIGH: "That amount is more than your available balance.",
  BELOW_MINIMUM: "That amount is below the minimum payout.",
  UNKNOWN_ACTION: "That action is not supported.",
  NOT_ACTIVATED: "Activate your creator access to continue.",
  NETWORK_ERROR: "We could not reach the server. Check your connection and try again.",
};

async function request(path, options = {}) {
  try {
    const response = await fetch(path, { credentials: "same-origin", ...options });
    const data = await response.json().catch(() => ({}));
    return { ok: response.ok, status: response.status, data };
  } catch {
    return {
      ok: false,
      status: 0,
      data: {
        success: false,
        code: "NETWORK_ERROR",
        message: ERROR_COPY.NETWORK_ERROR,
      },
    };
  }
}

function post(path, body) {
  return request(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body || {}),
  });
}

export const creatorAuth = {
  session: () => request("/api/creator/session"),
  requestCode: (email) => post("/api/creator/auth/request-code", { email }),
  verifyCode: (email, code, remember) =>
    post("/api/creator/auth/verify-code", { email, code, remember }),
  activate: (token) => post("/api/creator/activate", { token }),
  logout: () => post("/api/creator/auth/logout"),
};

export const ambassador = {
  action: (action, payload = {}) => post("/api/creator/ambassador", { action, ...payload }),
};

export const creatorPayout = {
  getMethod: () => request("/api/creator/payout-method"),
  savePaypal: (paypal_email) => post("/api/creator/payout-method", { paypal_email }),
};

export const creatorAccount = {
  get: () => request("/api/creator/account"),
  save: (patch) => post("/api/creator/account", patch),
};

export function friendlyMessage(data, fallback = "Something went wrong. Please try again.") {
  if (!data) return fallback;
  return data.message || ERROR_COPY[data.code] || fallback;
}