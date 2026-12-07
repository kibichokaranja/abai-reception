import { headers } from "next/headers";
import { BrandHeader } from "@/components/BrandHeader";
import { StaffLoginForm } from "@/components/StaffLoginForm";
import { WebsiteApiStatus } from "@/components/WebsiteApiStatus";
import { getStaffSession, websiteApiKeyConfigured } from "@/lib/staff-auth";
import { staffGreetingForSession } from "@/lib/staff-greeting";

function requestOrigin(headerStore: Headers): string {
  const host =
    headerStore.get("x-forwarded-host") ?? headerStore.get("host") ?? "";
  if (!host) return "";
  const proto = headerStore.get("x-forwarded-proto") ?? "https";
  return `${proto}://${host}`;
}

export default async function WebsiteApiPage() {
  const session = await getStaffSession();
  const authenticated = session?.role === "website_api";
  const greeting = authenticated
    ? await staffGreetingForSession(session)
    : null;
  const headerStore = await headers();
  const origin = requestOrigin(headerStore);
  const publicReviewsPath = "/reviews";
  const apiPath = "/api/website/reviews";

  return (
    <div className="min-h-dvh pb-20">
      <BrandHeader compact greeting={greeting} />
      {authenticated ? (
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
      ) : (
        <StaffLoginForm
          title="Website API login"
          description="Sign in with your Website API username and password. This portal shows connection status for linking the hotel website to guest reviews — not a feedback desk."
          loginPath="/api/website/login"
        />
      )}
    </div>
  );
}
