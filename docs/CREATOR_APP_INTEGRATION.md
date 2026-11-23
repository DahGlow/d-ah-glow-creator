# D'Ah Glow Creator — integration with the Ambassador backend

This document describes how the Creator portal (`creator.dahglow.com`) talks to the
existing D'Ah Glow ambassador backend. It records what is built, what the live
service currently answers, and what the store app must expose for the portal to be
fully live.

## 1. Architecture

- **This app** (D'Ah Glow Creator) is a separate frontend. It does not own ambassadors,
  referral links, commissions, payouts or Shopify tracking.
- **The store app** (`https://glow-functional-style-hub.base44.app`) owns all of it and
  exposes it through `POST /api/ambassador`, selected by an `action` field.
- Every call from the browser goes to this app's own server routes
  (`/api/creator/*`). Those routes hold the session and the ambassador token, and
  forward the request to the store API server to server. No ambassador token, and no
  long-lived credential, ever reaches browser JavaScript, `localStorage` or a URL.

```
browser ──(HttpOnly session cookie)──▶ /api/creator/ambassador ──(Bearer amb_...)──▶ store /api/ambassador
```

## 2. Base URL and endpoints

```
STORE_API_BASE = https://glow-functional-style-hub.base44.app
AMBASSADOR_ENDPOINT = ${STORE_API_BASE}/api/ambassador
```

| Method | Path | Used by this app |
| --- | --- | --- |
| `POST` | `/api/ambassador` | yes, every action |
| `POST` | `/api/ambassador/click` | no (storefront only) |
| `POST` | `/api/ambassador/webhook` | no (Shopify only) |

Supported actions, all proxied by this app and restricted to this list server-side:
`me`, `products`, `product`, `create_link`, `links`, `delete_link`, `stats`, `commissions`,
`payouts`, `request_payout`, `update_profile`.

- `commissions` → `{ success, commissions: [{ id, product_title, image, amount, status: "pending" | "paid" | "reversed", created_at }] }`,
  used by the Earning history screen (All / Paid / Pending tabs).
- `delete_link` → `{ product_handle, link_id }`, used by Tracking links; answers
  `{ success: true }` once the link stops tracking.
- `update_profile` → any of `display_name`, `phone`, `email`, `country`, `instagram`,
  `tiktok`, `post_channels`; answers `{ success: true, profile }` with the saved profile.

These three actions are new: the store app must implement them before the Earning
history, link deletion and profile editing screens can save.

### Live status (re-verified 2026-11-23)

`STORE_API_BASE` (`https://glow-functional-style-hub.base44.app`) is the correct store
app: it serves the same site as `fr.dahglow.com`. `POST /api/ambassador` is **not
deployed** on it:

| Request | Answer |
| --- | --- |
| `POST /api/ambassador` with a JSON body | `404` + the store's HTML shell |
| `POST /api/ambassador` with `Accept: application/json` | `406` `{"error":"Only HTML requests are supported here"}` |
| `POST /api/ambassador/me`, `/api/ambassadors`, `/api/creator`, `/api/partner`, … | the same `404` HTML shell |
| `POST /functions/ambassador` (and 12 other candidate names) | `404` `Backend function '<name>' not found or not deployed` |

An intentionally nonexistent path answers exactly the same way, so the route is
missing on the store app, not the host. Until the store app deploys it, every Creator
data call answers `ENDPOINT_UNAVAILABLE`; nothing is simulated, and the portal picks
the route up with no change here.

### How failures are reported

`callAmbassador` classifies every failure instead of collapsing them into one message,
and logs `{action, http_status, content_type, duration_ms, error_name, error_message}`
server-side, never the token, the request body or the response body:

- `ENDPOINT_UNAVAILABLE` — 404/405/406/415, or a non-JSON answer
- `NETWORK_ERROR` — `fetch` threw (connection refused, DNS, TLS)
- `TIMEOUT` — `AbortSignal.timeout(15000)` fired
- `UNAUTHORIZED` — 401 from the store
- `BAD_RESPONSE` — JSON that is neither a success nor a coded error, or a 5xx

The store's own business codes (`AMBASSADOR_NOT_ACTIVE`, `PRODUCT_NOT_ELIGIBLE`, …) are
passed through unchanged.

## 3. Login architecture (passwordless email code)

The portal never collects passwords and never registers anyone.

1. `POST /api/creator/auth/request-code` `{ email }`
   - rate limited: max 5 codes per 15 minutes per email, 40 second cooldown
   - generates a 6-digit code, stores **only** `sha256(code + ":" + email)` with a
     10-minute expiry, then sends it with the `CreatorLoginCode` email template
   - always answers generically, so the response cannot be used to discover accounts
2. `POST /api/creator/auth/verify-code` `{ email, code, remember }`
   - single use, 10-minute expiry, max 5 attempts per code
   - on success creates an opaque 256-bit session, stores only its SHA-256 hash in
     `CreatorSession`, and sets it as an `HttpOnly`, `SameSite=Lax`, `Secure` cookie
     (30 days when "keep me signed in", otherwise 12 hours)
   - then resolves the ambassador profile with `action: "me"`
3. `GET /api/creator/session` — who is signed in, plus the live profile, balance and
   settings, or `{ authenticated: false }`
4. `POST /api/creator/auth/logout` — deletes the session record and clears the cookie

### Activation (ambassador token)

The documented supported credential for a separate app is the admin-generated
`amb_...` token. After the email is verified:

- if no token is stored for that email, the portal shows **Activate your creator
  access** (`/activate`) and asks for the token once
- `POST /api/creator/activate` validates it with `action: "me"`, rejects a token whose
  profile email differs from the verified email, then stores it in `CreatorAccess`
  (server-side only, never returned to the browser)
- if the profile is `pending`/`suspended`, the portal shows the access-restricted
  screen (`/access`) with the API's own message

### Required store-side endpoints for email-only login

The portal's own email login is self-contained. If D'Ah Glow later wants the store
backend to issue creator sessions directly, the store app must add:

- `POST /api/ambassador/auth/request-code`
- `POST /api/ambassador/auth/verify-code`
- `POST /api/ambassador/auth/refresh`
- `POST /api/ambassador/auth/logout`

and accept that short-lived creator session in addition to `amb_...` tokens and
Base44 session tokens.

## 4. Data model added by this app

| Entity | Purpose | Access |
| --- | --- | --- |
| `CreatorAccess` | email → `amb_` token, username, token hint | admin only |
| `CreatorSession` | hashed session cookie, expiry | admin only |
| `CreatorLoginCode` | hashed login code, expiry, attempts | admin only |

All three are written and read through the service role inside server routes.

## 5. Example fetch functions

```ts
const API_BASE_URL = "https://glow-functional-style-hub.base44.app";
const ENDPOINT = `${API_BASE_URL}/api/ambassador`;

async function ambassadorAction(token: string, action: string, extra: object = {}) {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ action, ...extra }),
  });
  return response.json();
}

export const getMe = (token: string) => ambassadorAction(token, "me");
export const getProducts = (token: string) => ambassadorAction(token, "products");
export const previewProduct = (token: string, product_url: string) =>
  ambassadorAction(token, "product", { product_url });
export const createLink = (token: string, product_url: string) =>
  ambassadorAction(token, "create_link", { product_url });
export const getLinks = (token: string) => ambassadorAction(token, "links");
export const getStats = (token: string) => ambassadorAction(token, "stats");
export const getPayouts = (token: string) => ambassadorAction(token, "payouts");
export const requestPayout = (
  token: string,
  amount: number,
  method: string,
  notes?: string
) => ambassadorAction(token, "request_payout", { amount, method, notes });
```

Inside this app the same calls run server-side from
`src/lib/store-api.server.js` (`callAmbassador`) and are exposed to the UI through
`POST /api/creator/ambassador`.

## 6. Error codes handled in the UI

`UNAUTHORIZED`, `AMBASSADOR_NOT_ACTIVE`, `AMBASSADOR_SUSPENDED`,
`PRODUCT_NOT_ELIGIBLE`, `PRODUCT_NOT_FOUND`, `INVALID_URL`, `PAYOUT_PENDING`,
`AMOUNT_TOO_HIGH`, `BELOW_MINIMUM`, `UNKNOWN_ACTION`, plus the transport states
`ENDPOINT_UNAVAILABLE`, `NETWORK_ERROR`, `BAD_RESPONSE`, `NOT_ACTIVATED`.

## 7. Environment and deployment

- No third-party API key is required: the store API is called server-side with the
  ambassador's own token.
- The store base URL lives in `src/lib/store-api.server.js` (`STORE_API_BASE`). Change
  it there if the store app moves.
- Publish this app, then connect the custom domain `creator.dahglow.com` in
  Dashboard → Domains (add the CNAME/A records the dashboard shows, then verify). The
  Creator app is a separate app and never replaces the storefront domain.
- No CORS configuration is needed between the two apps: the browser only ever talks to
  `creator.dahglow.com`, and the server-to-server call carries no cookies.

## 8. Security rules enforced

- No password field, no registration, no long-lived token in the browser.
- Login codes are hashed, single use, short lived, rate limited.
- Sessions are opaque, hashed at rest, `HttpOnly`, revocable.
- The ambassador token is bound to the verified email and stored server-side.
- Commission, eligibility, clicks and payouts are never computed in the browser; they
  are read from the store API.
