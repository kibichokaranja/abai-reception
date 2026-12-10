import { overallForRow, recommendLabelForRow } from "@/lib/staff-analytics";
import type { GuestFeedbackRow } from "@/lib/types";

export type PublicReview = {
  id: string;
  visit_date: string;
  guest_name: string | null;
  overall: number | null;
  recommend: string;
  comment: string;
  created_at: string;
};

const MS_DAY = 24 * 60 * 60 * 1000;

/**
 * Positive for public display:
 * - If an overall score exists, it must be >= 4 (recommend alone cannot promote a weak stay).
 * - Otherwise fall back to recommend_score >= 4, then legacy recommend === "yes".
 */
export function isPositiveReview(row: GuestFeedbackRow): boolean {
  const overall = overallForRow(row);
  if (overall != null) {
    return overall >= 4;
  }
  if (typeof row.recommend_score === "number") {
    return row.recommend_score >= 4;
  }
  return row.recommend === "yes";
}

function withinMonths(iso: string, months: number, now = Date.now()): boolean {
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return false;
  return now - t <= months * 30 * MS_DAY;
}

function withinYears(iso: string, years: number, now = Date.now()): boolean {
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return false;
  return now - t <= years * 365 * MS_DAY;
}

/**
 * PostgREST OR filter matching {@link isPositiveReview}.
 * Excludes rows whose set overall is below 4 even when recommend is "yes".
 */
export const PUBLIC_POSITIVE_OR_FILTER = [
  "overall_experience.gte.4",
  "and(overall_experience.is.null,overall_stay.gte.4)",
  "and(overall_experience.is.null,overall_stay.is.null,recommend_score.gte.4)",
  "and(overall_experience.is.null,overall_stay.is.null,recommend_score.is.null,recommend.eq.yes)",
].join(",");

/**
 * Shape that could appear on the public reviews page once IT (or owner)
 * sets approval_status to approved — positive + non-empty comment.
 * Does not check approval, relevance, or time windows (UI candidate badge).
 */
export function isPublicReviewCandidate(row: GuestFeedbackRow): boolean {
  const comment = row.comment?.trim() ?? "";
  return comment.length > 0 && isPositiveReview(row);
}

/**
 * Public hotel-website reviews:
 * - IT/owner approval_status === "approved" only (pending + denied/rejected never)
 * - positive + non-empty comment
 * - disappear after 1 year
 * - 10 most recent positive from the last 3 months (among those still eligible)
 */
export function selectPublicReviews(
  rows: GuestFeedbackRow[],
  now = Date.now(),
): PublicReview[] {
  const eligible = rows.filter((row) => {
    if (row.approval_status !== "approved") return false;
    if (row.is_irrelevant) return false;
    const stamp = row.created_at || row.visit_date;
    if (!withinYears(stamp, 1, now)) return false;
    if (!withinMonths(stamp, 3, now)) return false;
    return isPublicReviewCandidate(row);
  });

  eligible.sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );

  return eligible.slice(0, 10).map((row) => ({
    id: row.id,
    visit_date: row.visit_date,
    guest_name: row.guest_name?.trim() || null,
    overall: overallForRow(row),
    recommend: recommendLabelForRow(row),
    comment: row.comment!.trim(),
    created_at: row.created_at,
  }));
}
