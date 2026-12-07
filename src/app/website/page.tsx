import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { BrandHeader } from "@/components/BrandHeader";
import { WebsiteApiStatus } from "@/components/WebsiteApiStatus";
import { getStaffSession, websiteApiKeyConfigured } from "@/lib/staff-auth";
import { staffGreetingForSession } from "@/lib/staff-greeting";
import {
  homePathForRole,
  loginRedirectForPortal,
} from "@/lib/staff-routes";

function requestOrigin(headerStore: Headers): string {
  const host =
    headerStore.get("x-forwarded-host") ?? headerStore.get("host") ?? "";
  if (!host) return "";
  const proto = headerStore.get("x-forwarded-proto") ?? "https";
  return `${proto}://${host}`;
}

export default async function WebsiteApiPage() {
  const session = await getStaffSession();
  if (!session) {
    redirect(loginRedirectForPortal("/website"));
  }
  if (session.role !== "website_api") {
    redirect(homePathForRole(session.role));
  }

  const greeting = await staffGreetingForSession(session);
  const headerStore = await headers();
  const origin = requestOrigin(headerStore);
  const publicReviewsPath = "/reviews";
  const apiPath = "/api/website/reviews";

  return (
    <div className="min-h-dvh pb-20">
      <BrandHeader compact greeting={greeting} />
      <WebsiteApiStatus
        status={{
          apiKeyConfigured: websiteApiKeyConfigured(),
          publicReviewsUrl: origin
            ? `${origin}${publicReviewsPath}`
            : publicReviewsPath,
          websiteApiEndpoint: origin ? `${origin}${apiPath}` : apiPath,
          authHint:
            "Authorize with Authorization: Bearer <WEBSITE_API_KEY> or X-Api-Key: <WEBSITE_API_KEY>.",
        }}
      />
    </div>
  );
}
