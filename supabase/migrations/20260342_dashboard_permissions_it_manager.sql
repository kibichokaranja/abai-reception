-- IT manager dashboard visibility becomes owner-editable (same pattern as management).
-- Extends role-slot dashboard_permissions + seeds per-user rows for existing IT accounts.
-- Run in Supabase SQL Editor after 20260341, then Redeploy Vercel.

-- Allow it_manager in the role-slot table (defaults / env-bootstrap fallback).
alter table public.dashboard_permissions
  drop constraint if exists dashboard_permissions_role_check;

alter table public.dashboard_permissions
  add constraint dashboard_permissions_role_check
  check (role in ('management', 'reception', 'it_manager'));

-- Default IT rights match the previous hardcoded set (approve on, export off).
insert into public.dashboard_permissions as dp (
  role,
  show_analytics,
  show_category_averages,
  show_question_carousel,
  show_feedback_list,
  show_comments,
  show_guest_details,
  show_date_filters,
  show_low_score_filter,
  show_export,
  can_approve_feedback
) values (
  'it_manager',
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  false,
  true
)
on conflict (role) do nothing;

-- Seed per-user rows for existing IT manager accounts from role-slot / defaults.
insert into public.dashboard_user_permissions as dup (
  staff_user_id,
  show_analytics,
  show_category_averages,
  show_question_carousel,
  show_feedback_list,
  show_comments,
  show_guest_details,
  show_date_filters,
  show_low_score_filter,
  show_export,
  can_approve_feedback
)
select
  u.id,
  coalesce(dp.show_analytics, true),
  coalesce(dp.show_category_averages, true),
  coalesce(dp.show_question_carousel, true),
  coalesce(dp.show_feedback_list, true),
  coalesce(dp.show_comments, true),
  coalesce(dp.show_guest_details, true),
  coalesce(dp.show_date_filters, true),
  coalesce(dp.show_low_score_filter, true),
  coalesce(dp.show_export, false),
  coalesce(dp.can_approve_feedback, true)
from public.staff_users u
left join public.dashboard_permissions dp on dp.role = u.role
where u.role = 'it_manager'
on conflict (staff_user_id) do nothing;

comment on table public.dashboard_permissions is
  'Owner-controlled visibility defaults for management, reception, and IT manager dashboards.';

comment on table public.dashboard_user_permissions is
  'Owner-controlled per-user dashboard visibility for management, staff desk, and IT manager accounts.';
