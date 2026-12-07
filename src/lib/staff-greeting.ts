import { getSupabaseAdminClient } from "@/lib/supabase-admin";
import type { StaffSession } from "@/lib/staff-auth";
import { VISIT_TIMEZONE } from "@/lib/visit-date";
import { STAFF_DESK_LABEL } from "@/lib/types";

export type DayPeriod = "morning" | "afternoon" | "evening";

/** Morning before 12, afternoon before 17, else evening — Africa/Nairobi. */
export function dayPeriodInNairobi(now: Date = new Date()): DayPeriod {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: VISIT_TIMEZONE,
    hour: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const hourPart = parts.find((p) => p.type === "hour")?.value;
  let hour = Number.parseInt(hourPart ?? "", 10);
  if (!Number.isFinite(hour)) return "morning";
  if (hour === 24) hour = 0;
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}

export function greetingPrefix(period: DayPeriod = dayPeriodInNairobi()): string {
  if (period === "morning") return "Good morning";
  if (period === "afternoon") return "Good afternoon";
  return "Good evening";
}

function bootstrapLabel(role: StaffSession["role"]): string {
  if (role === "owner") return "Owner";
  if (role === "management") return "Management";
  if (role === "reception") return STAFF_DESK_LABEL;
  if (role === "it_manager") return "IT manager";
  if (role === "website_api") return "Website API";
  return "Owner";
}

/**
 * Resolve a greeting display name for the signed-in staff member.
 * Prefers `staff_users.display_name`, then username; env bootstrap → role label.
 */
export async function resolveStaffGreetingName(
  session: StaffSession,
): Promise<string> {
  if (session.userId) {
    try {
      const supabase = getSupabaseAdminClient();
      const { data, error } = await supabase
        .from("staff_users")
        .select("display_name, username")
        .eq("id", session.userId)
        .maybeSingle();
      if (!error && data) {
        const name = data.display_name?.trim();
        if (name) return name;
        const username = data.username?.trim();
        if (username) return username;
      }
    } catch (err) {
      console.error("staff greeting name lookup failed", err);
    }
  }
  return bootstrapLabel(session.role);
}

/** e.g. “Good morning, Mr. Bedford Gitonga” */
export function formatStaffGreeting(displayName: string, now?: Date): string {
  const prefix = greetingPrefix(dayPeriodInNairobi(now));
  const name = displayName.trim();
  return name ? `${prefix}, ${name}` : prefix;
}

export async function staffGreetingForSession(
  session: StaffSession | null,
): Promise<string | null> {
  if (!session) return null;
  const name = await resolveStaffGreetingName(session);
  return formatStaffGreeting(name);
}
