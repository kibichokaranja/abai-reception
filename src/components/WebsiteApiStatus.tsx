"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export type WebsiteApiStatusInfo = {
  apiKeyConfigured: boolean;
  publicReviewsUrl: string;
  websiteApiEndpoint: string;
  authHint: string;
};

type Props = {
  status: WebsiteApiStatusInfo;
};

export function WebsiteApiStatus({ status }: Props) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function logout() {
    setSigningOut(true);
    try {
      await fetch("/api/staff/logout", {
        method: "POST",
        credentials: "include",
      });
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-6 px-4 py-10 animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-abai-navy sm:text-4xl">
            Website API
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-abai-muted">
            This portal connects the hotel’s main website to Abai guest reviews.
            It is not a staff feedback desk.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void logout()}
          disabled={signingOut}
          className="rounded-lg border border-abai-navy/20 px-4 py-2 text-sm font-medium text-abai-navy hover:bg-white disabled:opacity-70"
        >
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </div>

      <section className="space-y-4 rounded-2xl border border-abai-navy/10 bg-white p-6 shadow-sm">
        <h2 className="font-display text-xl font-semibold text-abai-navy">
          Connection status
        </h2>

        <dl className="space-y-4 text-sm">
          <div>
            <dt className="font-semibold uppercase tracking-wide text-abai-navy/70">
              API key
            </dt>
            <dd className="mt-1 flex items-center gap-2 text-abai-ink">
              <span
                className={`inline-block h-2.5 w-2.5 rounded-full ${
                  status.apiKeyConfigured ? "bg-emerald-600" : "bg-amber-500"
                }`}
                aria-hidden="true"
              />
              {status.apiKeyConfigured
                ? "WEBSITE_API_KEY is configured on the server"
                : "WEBSITE_API_KEY is not configured — set it in Vercel and redeploy"}
            </dd>
            <p className="mt-1 text-abai-muted">
              The secret value is never shown here. Use it only in server-side
              website requests.
            </p>
          </div>

          <div>
            <dt className="font-semibold uppercase tracking-wide text-abai-navy/70">
              Public reviews page
            </dt>
            <dd className="mt-1 break-all">
              <a
                href={status.publicReviewsUrl}
                className="font-medium text-abai-navy underline decoration-abai-gold/60 underline-offset-2 hover:decoration-abai-gold"
              >
                {status.publicReviewsUrl}
              </a>
            </dd>
          </div>

          <div>
            <dt className="font-semibold uppercase tracking-wide text-abai-navy/70">
              Website reviews API
            </dt>
            <dd className="mt-1 break-all font-mono text-[13px] text-abai-ink">
              GET {status.websiteApiEndpoint}
            </dd>
            <p className="mt-1 text-abai-muted">{status.authHint}</p>
          </div>
        </dl>
      </section>
    </div>
  );
}
