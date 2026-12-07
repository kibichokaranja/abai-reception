/** Shared staff username rules (create + docs). Email-style usernames allowed. */

export const STAFF_USERNAME_MIN = 2;
export const STAFF_USERNAME_MAX = 64;

/** Letters, numbers, `.` `_` `-` `@` `+` (email-style logins). */
export const STAFF_USERNAME_PATTERN = /^[a-zA-Z0-9._@+-]+$/;

export const STAFF_USERNAME_PATTERN_HINT =
  "letters, numbers, dots, underscores, hyphens, @, and +";

/** HTML pattern attribute (no leading/trailing anchors). */
export const STAFF_USERNAME_HTML_PATTERN = "[a-zA-Z0-9._@+-]+";

export function normalizeStaffUsername(raw: string): string {
  return raw.trim();
}

export function validateStaffUsername(
  raw: string,
): { ok: true; username: string } | { ok: false; error: string } {
  const username = normalizeStaffUsername(raw);
  if (
    username.length < STAFF_USERNAME_MIN ||
    username.length > STAFF_USERNAME_MAX
  ) {
    return {
      ok: false,
      error: `Username must be ${STAFF_USERNAME_MIN}–${STAFF_USERNAME_MAX} characters`,
    };
  }
  if (!STAFF_USERNAME_PATTERN.test(username)) {
    return {
      ok: false,
      error: `Username may only contain ${STAFF_USERNAME_PATTERN_HINT}`,
    };
  }
  return { ok: true, username };
}
