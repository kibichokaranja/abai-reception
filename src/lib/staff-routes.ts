import type { StaffUserRole } from "@/lib/types";

/** Dashboard home path for each staff role after login. */
export function homePathForRole(role: StaffUserRole): string {
  switch (role) {
    case "owner":
      return "/staff";
    case "management":
      return "/management";
    case "reception":
      return "/reception";
    case "it_manager":
      return "/it";
    case "website_api":
      return "/website";
  }
}

const PORTAL_HOMES = new Set([
  "/staff",
  "/management",
  "/reception",
  "/it",
  "/website",
]);

/**
 * Honor `?next=` only when it is a same-origin portal path for this role.
 * Reject open redirects and other portals.
 */
export function resolvePostLoginPath(
  role: StaffUserRole,
  next: string | null | undefined,
): string {
  const home = homePathForRole(role);
  if (!next) return home;
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("://")) {
    return home;
  }
  const pathOnly = next.split("?")[0]?.split("#")[0] ?? "";
  if (!PORTAL_HOMES.has(pathOnly)) return home;
  if (pathOnly !== home) return home;
  return pathOnly;
}

export function loginRedirectForPortal(portalPath: string): string {
  return `/login?next=${encodeURIComponent(portalPath)}`;
}
