import { createFileRoute } from "@tanstack/react-router";
import { asList, readSession } from "@/lib/creator-session.server";
import { serviceClient } from "@/lib/privileged.server";

const TEXT_LIMITS = {
  legal_name: 120,
  contact_email: 160,
  country: 80,
  street: 160,
  apartment: 80,
  city: 80,
  state: 80,
  postal_code: 20,
  bank_name: 120,
};

const BUSINESS_TYPES = [
  "Individual or sole proprietorship",
  "Single-member LLC",
  "Multi-member LLC",
  "Partnership",
  "Corporation",
  "Nonprofit",
];

function digits(value) {
  return String(value || "").replace(/\D/g, "");
}

function badRequest(message) {
  return Response.json({ success: false, code: "INVALID_INPUT", message }, { status: 400 });
}

/** Only what the creator may see: full SSN and bank numbers never leave the server. */
function sanitize(account) {
  return {
    legal_name: account.legal_name || "",
    contact_email: account.contact_email || "",
    dob_month: account.dob_month || "",
    dob_day: account.dob_day || "",
    dob_year: account.dob_year || "",
    country: account.country || "",
    street: account.street || "",
    apartment: account.apartment || "",
    city: account.city || "",
    state: account.state || "",
    postal_code: account.postal_code || "",
    ssn_provided: Boolean(account.ssn_provided),
    ssn_last4: account.ssn_last4 || "",
    id_provided: Boolean(account.id_provided),
    id_last4: account.id_last4 || "",
    business_type: account.business_type || "",
    business_type_requested: account.business_type_requested || "",
    business_type_status: account.business_type_status || "none",
    business_location: account.business_location || "",
    tax_edelivery: Boolean(account.tax_edelivery),
    bank_name: account.bank_name || "",
    routing_last4: account.routing_last4 || "",
    account_last4: account.account_last4 || "",
    has_bank: Boolean(account.routing_number && account.account_number),
  };
}

async function loadAccount(service, email) {
  const rows = asList(await service.entities.CreatorAccount.filter({ email }, { limit: 1 }));
  return rows[0] || null;
}

export const Route = createFileRoute("/api/creator/account")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const service = serviceClient(context);
        const session = await readSession(request, service);
        if (!session) {
          return Response.json(
            { success: false, code: "UNAUTHORIZED", message: "Your session expired. Please sign in again." },
            { status: 401 }
          );
        }

        const account = await loadAccount(service, session.email);
        return Response.json({ success: true, account: sanitize(account || {}) });
      },

      POST: async ({ request, context }) => {
        const service = serviceClient(context);
        const session = await readSession(request, service);
        if (!session) {
          return Response.json(
            { success: false, code: "UNAUTHORIZED", message: "Your session expired. Please sign in again." },
            { status: 401 }
          );
        }

        const existing = await loadAccount(service, session.email);
        const body = await request.json().catch(() => ({}));
        const patch = {};

        for (const [key, max] of Object.entries(TEXT_LIMITS)) {
          if (body[key] !== undefined && body[key] !== null) {
            patch[key] = String(body[key]).slice(0, max).trim();
          }
        }

        for (const key of ["dob_month", "dob_day", "dob_year"]) {
          if (body[key] !== undefined && body[key] !== null) {
            patch[key] = String(body[key]).slice(0, 4).trim();
          }
        }

        if (body.ssn !== undefined) {
          const value = digits(body.ssn);
          if (value && value.length !== 9) {
            return badRequest("Enter your 9-digit SSN or ITIN.");
          }
          if (value) {
            patch.ssn_last4 = value.slice(-4);
            patch.ssn_provided = true;
          }
        }

        if (body.id_number !== undefined) {
          const value = String(body.id_number || "").trim();
          if (value.length > 40) return badRequest("That ID number is too long.");
          if (value) {
            patch.id_last4 = value.slice(-4);
            patch.id_provided = true;
          }
        }

        if (body.routing_number !== undefined) {
          const value = digits(body.routing_number);
          if (value && value.length !== 9) {
            return badRequest("The routing number must be 9 digits.");
          }
          if (value) {
            patch.routing_number = value;
            patch.routing_last4 = value.slice(-4);
          }
        }

        if (body.account_number !== undefined) {
          const value = digits(body.account_number);
          if (value && (value.length < 4 || value.length > 17)) {
            return badRequest("The account number must be between 4 and 17 digits.");
          }
          if (value) {
            patch.account_number = value;
            patch.account_last4 = value.slice(-4);
          }
        }

        if (body.tax_edelivery !== undefined) {
          patch.tax_edelivery = Boolean(body.tax_edelivery);
        }

        if (body.business_type !== undefined) {
          const value = String(body.business_type || "").slice(0, 60).trim();
          if (value && !BUSINESS_TYPES.includes(value)) {
            return badRequest("Choose one of the listed business types.");
          }
          const current = existing?.business_type || "";
          if (value && value !== current) {
            patch.business_type_requested = value;
            patch.business_type_status = "pending";
          } else {
            patch.business_type_requested = "";
            patch.business_type_status = current ? "approved" : "none";
          }
        }

        if (body.business_location !== undefined) {
          patch.business_location = String(body.business_location || "").slice(0, 80).trim();
        }

        let saved;
        if (existing) {
          saved = await service.entities.CreatorAccount.update(existing.id, patch);
        } else {
          saved = await service.entities.CreatorAccount.create({ email: session.email, ...patch });
        }

        return Response.json({ success: true, account: sanitize(saved || { ...existing, ...patch }) });
      },
    },
  },
});