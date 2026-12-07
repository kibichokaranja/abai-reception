"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/** Kiosk dwell on /reviews after thank-you before returning to the guest form. */
export const REVIEWS_KIOSK_RETURN_MS = 5 * 60 * 1000;

type Props = {
  /** When true (post thank-you), auto-return to `/` after ~5 minutes. */
  autoReturn?: boolean;
};

export function ReviewsKioskControls({ autoReturn = false }: Props) {
  const router = useRouter();
  const [remainingMs, setRemainingMs] = useState(
    autoReturn ? REVIEWS_KIOSK_RETURN_MS : 0,
  );

  useEffect(() => {
    if (!autoReturn) return;

    const started = Date.now();
    const tick = window.setInterval(() => {
      const left = Math.max(0, REVIEWS_KIOSK_RETURN_MS - (Date.now() - started));
      setRemainingMs(left);
      if (left <= 0) {
        window.clearInterval(tick);
        router.push("/");
      }
    }, 1000);

    return () => window.clearInterval(tick);
  }, [autoReturn, router]);

  const remainingMinutes = Math.ceil(remainingMs / 60_000);

  return (
    <div className="mt-10 space-y-3 border-t border-abai-gold/30 pt-8 text-center">
      <Link
        href="/"
        className="inline-flex min-h-12 min-w-[16rem] items-center justify-center rounded-xl bg-abai-gold px-6 text-base font-semibold text-abai-navy hover:bg-abai-gold-hover"
      >
        Back to feedback form
      </Link>
      {autoReturn ? (
        <p className="text-sm text-abai-muted" aria-live="polite">
          Returning to the feedback form automatically in about{" "}
          {remainingMinutes} {remainingMinutes === 1 ? "minute" : "minutes"}.
        </p>
      ) : null}
    </div>
  );
}
