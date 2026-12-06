import { createFileRoute } from "@tanstack/react-router";
import { clean, readApplication } from "@/lib/application.server";
import { serviceClient } from "@/lib/privileged.server";

const MAX_HANDLES = 8;
const MAX_LINKS = 8;
const BRANDS = ["women", "men"];

function normalizeHandles(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((row) => ({ platform: clean(row?.platform, 24), handle: clean(row?.handle, 80) }))
    .filter((row) => row.platform && row.handle)
    .slice(0, MAX_HANDLES);
}

function normalizeLinks(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((row) => ({ platform: clean(row?.platform, 24), url: clean(row?.url, 400) }))
    .filter((row) => row.platform && /^https?:\/\/\S+\.\S+/i.test(row.url))
    .slice(0, MAX_LINKS);
}

function invalid(message) {
  return Response.json({ success: false, code: "INVALID", message }, { status: 400 });
}

export const Route = createFileRoute("/api/apply/submit")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const service = serviceClient(context);
        const application = await readApplication(request, service);

        if (!application) {
          return Response.json(
            {
              success: false,
              code: "NOT_VERIFIED",
              message: "Verify your email again to continue your application.",
            },
            { status: 403 }
          );
        }

        if (application.status && application.status !== "draft") {
          return Response.json({ success: true, status: application.status });
        }

        const body = await request.json().catch(() => ({}));

        const first_name = clean(body.first_name, 60);
        const last_name = clean(body.last_name, 60);
        const phone = clean(body.phone, 30);
        const country = clean(body.country, 60);
        const instagram = clean(body.instagram, 80);
        const tiktok = clean(body.tiktok, 80);
        const brands = (Array.isArray(body.brands) ? body.brands : [])
          .map((brand) => clean(brand, 20).toLowerCase())
          .filter((brand) => BRANDS.includes(brand));
        const extra_handles = normalizeHandles(body.extra_handles);
        const other_links = normalizeLinks(body.other_links);

        const tax_resident_us = body.tax_resident_us;
        const posts_elsewhere = body.posts_elsewhere;

        if (!first_name || !last_name) return invalid("Add your first and last name.");
        if (phone.replace(/\D/g, "").length < 6) return invalid("Add a phone number we can reach you on.");
        if (!brands.length) return invalid("Choose the brand you want to represent.");
        if (!instagram && !tiktok) {
          return invalid("Add at least one public Instagram or TikTok handle with 250+ followers.");
        }
        if (typeof tax_resident_us !== "boolean") {
          return invalid("Tell us whether you are a United States tax resident.");
        }
        if (tax_resident_us === false) {
          if (typeof body.posting_from_us !== "boolean") {
            return invalid("Tell us whether you create content from the United States.");
          }
          if (country.length < 2) return invalid("Tell us the country you are based in.");
        }
        if (typeof posts_elsewhere !== "boolean") {
          return invalid("Tell us whether you plan to post anywhere other than the handles above.");
        }
        if (posts_elsewhere && !other_links.length) {
          return invalid("Add at least one place where you plan to post your links.");
        }

        const birth_month = clean(body.birth_month, 2);
        const birth_day = clean(body.birth_day, 2);
        const birth_year = clean(body.birth_year, 4);
        if (!birth_month || !birth_day || !/^\d{4}$/.test(birth_year)) {
          return invalid("Add your full birthday.");
        }
        if (body.terms_accepted !== true || body.arbitration_accepted !== true) {
          return invalid("Please accept both agreements before joining.");
        }

        const submitted_at = new Date().toISOString();

        const taxPatch =
          tax_resident_us === false
            ? { posting_from_us: body.posting_from_us === true, country }
            : { country: "United States" };

        await service.entities.AmbassadorApplication.update(application.id, {
          first_name,
          last_name,
          phone,
          brands,
          instagram,
          tiktok,
          extra_handles,
          tax_resident_us,
          ...taxPatch,
          posts_elsewhere,
          other_links: posts_elsewhere ? other_links : [],
          birth_month,
          birth_day,
          birth_year,
          terms_accepted: true,
          arbitration_accepted: true,
          status: "pending",
          submitted_at,
        });

        return Response.json({ success: true, status: "pending", submitted_at });
      },
    },
  },
});