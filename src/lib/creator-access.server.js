import { callAmbassador } from "@/lib/store-api.server";
import { findAccess } from "@/lib/creator-session.server";

const TRANSPORT_WARNINGS = {
  ENDPOINT_UNAVAILABLE: "The D'Ah Glow ambassador service is not available right now.",
  TIMEOUT: "The D'Ah Glow ambassador service did not answer in time.",
  NETWORK_ERROR: "We could not connect to the D'Ah Glow ambassador service.",
  BAD_RESPONSE: "The D'Ah Glow ambassador service returned an unexpected response.",
};

/**
 * Resolves the ambassador's live state from the store backend using the
 * server-side token. Never returns the token itself.
 */
export async function resolveAccess(service, email) {
  const access = await findAccess(service, email);

  if (!access || !access.ambassador_token) {
    return {
      status: "needs_activation",
      message: null,
      profile: null,
      balance: null,
      settings: null,
      access: access || null,
    };
  }

  const { status, data } = await callAmbassador({ token: access.ambassador_token, action: "me" });

  if (data?.success && data.profile) {
    if (access.status !== "active") {
      await service.entities.CreatorAccess.update(access.id, { status: "active" }).catch(() => {});
    }
    return {
      status: "active",
      message: null,
      profile: data.profile,
      balance: data.balance || null,
      settings: data.settings || null,
      access,
    };
  }

  const code = data?.code;

  if (code === "AMBASSADOR_NOT_ACTIVE" || code === "AMBASSADOR_SUSPENDED") {
    return {
      status: "blocked",
      code,
      message:
        data.message ||
        "Your D'Ah Glow Ambassador account is not active. Contact your ambassador manager.",
      profile: null,
      balance: null,
      settings: null,
      access,
    };
  }

  if (status === 401 || code === "UNAUTHORIZED") {
    if (access.status !== "invalid") {
      await service.entities.CreatorAccess.update(access.id, { status: "invalid" }).catch(() => {});
    }
    return {
      status: "needs_activation",
      code: "TOKEN_INVALID",
      message: "Your creator access token is no longer valid. Activate again with a new token.",
      profile: null,
      balance: null,
      settings: null,
      access,
    };
  }

  const transportCode = TRANSPORT_WARNINGS[code]
    ? code
    : status === 0
      ? "NETWORK_ERROR"
      : "BAD_RESPONSE";

  return {
    status: "active",
    code: transportCode,
    warning: TRANSPORT_WARNINGS[transportCode],
    profile: null,
    balance: null,
    settings: null,
    access,
  };
}