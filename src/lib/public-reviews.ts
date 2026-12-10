import { PUBLIC_POSITIVE_OR_FILTER } from "@/lib/public-review-rules";
import { getSupabaseAdminClient } from "@/lib/supabase-admin";
import { SURVEY_V2_SELECT_COLUMNS, type GuestFeedbackRow } from "@/lib/types";
import type { SupabaseClient } from "@supabase/supabase-js";

export type { PublicReview } from "@/lib/public-review-rules";
export {
  isPositiveReview,
  isPublicReviewCandidate,
  PUBLIC_POSITIVE_OR_FILTER,
  selectPublicReviews,
} from "@/lib/public-review-rules";

/**
 * Shared Supabase query for /reviews and public/website review APIs.
 * Requires IT/owner approval_status = approved. Positive filtering is
 * enforced in the query (OR filter) and again in selectPublicReviews.
 * Pending and rejected (denied) rows are never returned.
 */
export async function queryPublicReviewCandidates(
  supabase: SupabaseClient = getSupabaseAdminClient(),
): Promise<{ rows: GuestFeedbackRow[]; error: { message: string } | null }> {
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

  const { data, error } = await supabase
    .from("guest_feedback")
    .select(SURVEY_V2_SELECT_COLUMNS)
    .eq("approval_status", "approved")
    .eq("is_irrelevant", false)
    .gte("created_at", oneYearAgo.toISOString())
    .not("comment", "is", null)
    .neq("comment", "")
    .or(PUBLIC_POSITIVE_OR_FILTER)
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) {
    return { rows: [], error: { message: error.message } };
  }

  return {
    rows: (data ?? []) as unknown as GuestFeedbackRow[],
    error: null,
  };
}

/**
 * All-time count of every guest_feedback row ever submitted — not limited
 * to positive, approved, commented, or recent. Used for public display
 * alongside the positive-only list.
 */
export async function countAllGuestFeedbackSubmissions(
  supabase: SupabaseClient = getSupabaseAdminClient(),
): Promise<{ totalSubmitted: number; error: { message: string } | null }> {
  const { count, error } = await supabase
    .from("guest_feedback")
    .select("id", { count: "exact", head: true });

  if (error) {
    return { totalSubmitted: 0, error: { message: error.message } };
  }

  return { totalSubmitted: count ?? 0, error: null };
}
