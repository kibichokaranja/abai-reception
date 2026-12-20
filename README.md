# Abai Reception — Guest Feedback

Front-desk / QR guest feedback for **Abai Lodges & Spa** (“Exclusivity Redefined”).

- Guest kiosk form at `/` — **Guest Feedback**; conditional questions by services; room number; **server-side IP geofence** (no browser location prompt); consent required; thank-you welcome-back copy; footer **Powered by OrbitXSolutions** (pink **X**)
- **Staff login** at **`/login`** — one shared username + password page for every staff role (and admin/owner); after sign-in you are routed to your role dashboard. Unauthenticated visits to `/staff`, `/management`, `/reception`, `/it`, or `/website` redirect here (optional `?next=`).
- **Owner** dashboard `/staff` — time-of-day greeting after login; opens on the **pending queue** so new guest submissions are visible before approval; analytics, full-question carousel, mark irrelevant, Abai-themed PDF / Excel export, create/edit/delete users (incl. IT manager + Website API roles; email-style usernames with `@` allowed), **dashboard visibility** editor (per-user toggles for management, staff desk, and IT manager, incl. grantable **approve pending**); **all rights**
- **Management** dashboard `/management` — title **Management**; time-of-day greeting after login; can **see** pending; dashboards / approve live reviews only when owner grants those rights
- **IT manager** dashboard `/it` — time-of-day greeting after login; review gate + dashboards follow owner visibility toggles (approve defaults on; mark irrelevant stays IT + owner)
- **Staff desk** dashboard `/reception` — time-of-day greeting after login; **approved** feedback only; visibility controlled by owner
- **Website API** status `/website` — tiny connection status for `website_api` users (not a feedback desk)
- **Public reviews** at `/reviews` — copy: The most recent guest reviews at Abai Lodges & Spa.; shows all-time **reviews submitted** count; **Website API** and `/api/public/reviews` select the same positive list (overall ≥ 4, last 3 months, expire after 1 year; up to 10) plus `totalSubmitted`
- Supabase Postgres + RLS; Vercel-ready Next.js App Router + Tailwind

## Stack

- Next.js 15 (App Router) + Tailwind CSS 4
- Supabase (`guest_feedback` + `staff_users` + `dashboard_permissions`)
- Env bootstrap passwords + DB users; signed cookie session (`role: owner | management | reception | it_manager | website_api`); shared `/login` + `/api/login`

## Local setup

```bash
npm install
cp .env.example .env.local
# fill in Supabase + staff secrets + ABAI_GEOFENCE_ALLOWLIST (+ WEBSITE_API_KEY)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (guest), **[/login](http://localhost:3000/login)** (all staff), [/staff](http://localhost:3000/staff), [/management](http://localhost:3000/management), [/it](http://localhost:3000/it), [/reception](http://localhost:3000/reception), [/website](http://localhost:3000/website), [/reviews](http://localhost:3000/reviews).

### Staff login routing

| Role (`staff_users.role`) | After `/login` |
|---------------------------|----------------|
| `owner` | `/staff` |
| `management` | `/management` |
| `reception` | `/reception` |
| `it_manager` | `/it` |
| `website_api` | `/website` |

Already signed in? Visiting `/login` sends you to your role home. Env bootstrap passwords (no username) still work per role until that role has an active DB user.

## Supabase

1. Create a project (pick a region close to Kenya / your guests).
2. SQL Editor → run migrations in order (see below).
3. Project Settings → API → copy **Project URL**, **anon public** (or publishable) key, and **service_role** (or secret) key.

### Migrations (run in order on existing projects)

| File | Purpose |
|------|---------|
| [`20260322_guest_feedback.sql`](supabase/migrations/20260322_guest_feedback.sql) | Create table + RLS (fresh installs) |
| [`20260323_guest_feedback_service_role_grants.sql`](supabase/migrations/20260323_guest_feedback_service_role_grants.sql) | `GRANT` for staff service role |
| [`20260324_guest_feedback_staff_comment.sql`](supabase/migrations/20260324_guest_feedback_staff_comment.sql) | Legacy staff_experience + comment |
| [`20260325_guest_feedback_survey_v2.sql`](supabase/migrations/20260325_guest_feedback_survey_v2.sql) | **Survey v2 columns** |
| [`20260326_guest_feedback_optional_identity.sql`](supabase/migrations/20260326_guest_feedback_optional_identity.sql) | Allow empty name/phone on submit |
| [`20260327_guest_feedback_visit_date.sql`](supabase/migrations/20260327_guest_feedback_visit_date.sql) | **`visit_date`** (Africa/Nairobi) |
| [`20260328_guest_feedback_first_visit_purpose.sql`](supabase/migrations/20260328_guest_feedback_first_visit_purpose.sql) | **`first_visit`** + legacy **`purpose_of_visit`** |
| [`20260329_purpose_services_array.sql`](supabase/migrations/20260329_purpose_services_array.sql) | **`purpose_of_visit_services text[]`** (multi-select) |
| [`20260330_staff_users.sql`](supabase/migrations/20260330_staff_users.sql) | **`staff_users`** (username + bcrypt + role) |
| [`20260331_staff_users_display_name.sql`](supabase/migrations/20260331_staff_users_display_name.sql) | **`display_name`** on staff_users |
| [`20260332_dashboard_permissions.sql`](supabase/migrations/20260332_dashboard_permissions.sql) | **Owner-editable** management/staff-desk visibility |
| [`20260333_reception_no_carousel.sql`](supabase/migrations/20260333_reception_no_carousel.sql) | Force reception `show_question_carousel = false` |
| [`20260334_guest_feedback_room_number.sql`](supabase/migrations/20260334_guest_feedback_room_number.sql) | **`room_number`** |
| [`20260335_guest_feedback_approval.sql`](supabase/migrations/20260335_guest_feedback_approval.sql) | **`approval_status`** pending → approved |
| [`20260336_guest_feedback_irrelevant.sql`](supabase/migrations/20260336_guest_feedback_irrelevant.sql) | **`is_irrelevant`** analytics filter |
| [`20260337_guest_feedback_geofence_coords.sql`](supabase/migrations/20260337_guest_feedback_geofence_coords.sql) | Legacy **`submit_lat` / `submit_lng`** (kept; unused by batch 5) |
| [`20260338_staff_users_it_website_roles.sql`](supabase/migrations/20260338_staff_users_it_website_roles.sql) | Roles **`it_manager`** + **`website_api`** |
| [`20260339_guest_feedback_submit_ip.sql`](supabase/migrations/20260339_guest_feedback_submit_ip.sql) | **`submit_ip`** server geofence audit |
| [`20260340_dashboard_permissions_approve.sql`](supabase/migrations/20260340_dashboard_permissions_approve.sql) | **`can_approve_feedback`** (owner-grantable for management) |
| [`20260341_dashboard_user_permissions.sql`](supabase/migrations/20260341_dashboard_user_permissions.sql) | **Per-user** dashboard visibility (`dashboard_user_permissions`) |
| [`20260342_dashboard_permissions_it_manager.sql`](supabase/migrations/20260342_dashboard_permissions_it_manager.sql) | **IT manager** owner-editable visibility (role-slot + seed existing IT users) |

### RLS summary

| Role | Capability |
|------|------------|
| `anon` | `INSERT` only on `guest_feedback` (public form) |
| `authenticated` | `SELECT` on `guest_feedback` (reserved) |
| Service role | Full access (staff APIs after login); only path to `staff_users` / `dashboard_permissions` |

## Environment variables

| Variable | Where | Purpose |
|----------|--------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Client + server | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client + server | Guest inserts — or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Staff reads / users — or `SUPABASE_SECRET_KEY` |
| `STAFF_PASSWORD` | Server only | Owner bootstrap for `/staff` |
| `MANAGEMENT_PASSWORD` | Server only | Management bootstrap for `/management` |
| `RECEPTION_PASSWORD` | Server only | Staff desk bootstrap for `/reception` |
| `IT_MANAGER_PASSWORD` | Server only | IT manager bootstrap for `/it` |
| `STAFF_SESSION_SECRET` | Server only | Signs session cookie; ≥16 chars |
| `WEBSITE_API_KEY` | Server only | Auth for `GET /api/website/reviews` |
| `ABAI_GEOFENCE_ALLOWLIST` | Server only | Comma-separated IPv4 / CIDRs (or `*`). Empty = fail closed in production |

### Geofence notes (batch 5 — option B)

- **No browser geolocation.** Submit checks the request IP against `ABAI_GEOFENCE_ALLOWLIST`.
- Off-site error (exact): `We’re sorry we couldn’t process your feedback. If you’re currently at Abai Lodges & Spa, please contact our Help Desk on +254 11 1054090. We’ll be happy to assist!`
- Soften copy/print via CSS + best-effort key intercepts (`user-select`, blank print overlay, Ctrl/Cmd+P/C discourage). A website **cannot** blank OS screenshot buttons or camera photos of the physical screen — do not claim otherwise.
- Legacy `ABAI_GEOFENCE_LAT` / `LNG` / `RADIUS_M` are **ignored** — remove from Vercel after deploy.

Once an active `staff_users` row exists for a role, that role’s env password stops working — use **username + password** instead.

**Usernames** may be email-style (`bgitonga@abai.ke`): letters, numbers, `.` `_` `-` `@` `+`, length 2–64, unique. No DB CHECK constraint on character set — app validation only. Authenticated staff headers greet with Good morning/afternoon/evening (Africa/Nairobi) plus the user’s **name** (`display_name`); env-bootstrap sessions fall back to the role label (e.g. Owner).

## Vercel deploy

Repo includes `vercel.json` with `"framework": "nextjs"`.

1. Import `kibichokaranja/abai-reception`.
2. Paste env vars for Production (especially `ABAI_GEOFENCE_ALLOWLIST`, `IT_MANAGER_PASSWORD`, `WEBSITE_API_KEY`).
3. Run any missing SQL (especially `20260341` + `20260342` for per-user / IT visibility) → **Redeploy**.
4. Guest `/` · Staff login `/login` · Owner `/staff` · Management `/management` · IT `/it` · Staff desk `/reception` · Website API `/website` · Reviews `/reviews` (after thank-you, kiosk dwells ~5 minutes then returns to `/`; “Back to feedback form” always available).

## Guest questions

Identity: **Name**, **Phone**, **Room number** (optional). Visit date is still stamped server-side.

- No Accommodation / Conferencing / Spa → flat numbering **1–13**.
- With those services → service-specific questions use **2.1, 2.2, 2.3…**; spa quality comes **before** leisure.
- Uniform question fonts; consent required; lodge-network IP required.

New submissions start **pending** until **owner** (or management / IT manager with the approve-reviews grant) approves. Management and IT can always **view** pending. **Mark irrelevant** is IT manager + owner only. Dashboards (except pending queues) show **approved** only.

## Website reviews API

Portal: sign in at **`/login`**, then **`/website`** — tiny Abai-branded connection status for `website_api` users (API key configured or not, public `/reviews` URL, endpoint path). Not a feedback desk. Create a Website API staff user in the owner UI; there is no env bootstrap password for this role.

```http
GET /api/website/reviews
Authorization: Bearer <WEBSITE_API_KEY>
```

Returns up to **10** most recent **positive** approved reviews with comments from the **last 3 months** (overall experience/stay ≥ 4, or recommend fallback when no overall), plus **`totalSubmitted`**: all-time count of every `guest_feedback` row (not limited to positive or approved). Weak overall scores are never promoted by recommend alone. Reviews older than **1 year** are excluded from the list. Public page: `/reviews`. JSON also at `/api/public/reviews` (no key; first name only). Positive filter is enforced in the Supabase query and again in selection.

## Permission matrix (defaults; owner can change)

| Capability | Owner `/staff` | Management `/management` | IT `/it` | Staff desk `/reception` |
|------------|----------------|--------------------------|----------|-------------------------|
| Category averages / carousel | ✓ | grantable (on by default) | grantable (on by default) | ✓ averages (default); no carousel |
| Feedback list | ✓ | grantable (on by default) | grantable (on by default) | ✗ (default) |
| See pending | ✓ | ✓ | ✓ | ✗ |
| Approve / reject (live) | ✓ | grantable | grantable (on by default) | ✗ |
| Mark irrelevant | ✓ | ✗ | ✓ | ✗ |
| Filters / ≤2.5 / hide irrelevant | ✓ | grantable (on by default) | grantable (on by default) | Date only |
| PDF / Excel export | ✓ | ✗ (default) | ✗ (default) | ✗ |
| Create / edit / delete user | ✓ | ✗ | ✗ | ✗ |
| Edit dashboard visibility (per user) | ✓ | ✗ | ✗ | ✗ |

## Smoke-test (after SQL + Redeploy)

1. `/` — Guest Feedback; no location prompt; off-network IP → exact Help Desk off-site error; print blanked; copy discourage. Room number only when Accommodation is selected. OS screenshots/camera photos cannot be blocked.
2. `/login` — shared staff sign-in; owner lands on `/staff` opened on **Pending approval** so new guest submissions are visible immediately (create user appears under Staff users **and** Dashboard visibility; assign rights per user).
3. `/management` — pending visible; Approve only if grant on for that user; no Mark irrelevant.
4. `/it` — opens on pending review gate; Approve → appears on approved dashboards + `/reviews`.
5. `/reviews` — Abai navy/gold branding; copy says The most recent guest reviews at Abai Lodges & Spa.; shows “N reviews submitted” (all-time submissions); list remains positive-only, approved, up to 10.

## Scripts

```bash
npm run dev      # local development
npm run build    # production build
npm run start    # serve production build
npm run lint     # eslint
```
