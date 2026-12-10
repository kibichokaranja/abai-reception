-- Public guest reviews gate (extends 20260335 approval_status).
-- /reviews and GET /api/website/reviews only show approval_status = 'approved'
-- (plus positive/comment/window filters in app code). Pending and rejected never
-- appear publicly. IT manager (or owner / granted management) Approve/Deny via the
-- staff feedback API; Deny maps to rejected and can be reversed with Approve.
-- Run in Supabase SQL Editor if 20260335 is already applied; safe to re-run.

-- Keep the existing check constraint values; document public-page semantics.
comment on column public.guest_feedback.approval_status is
  'pending | approved | rejected. Public /reviews and website reviews API require approved; denied/pending never show. Dashboards use approved for live lists; pending/denied queues for IT moderation.';

-- Ensure IT manager role-slot keeps approve-reviews on (public gate).
-- No-op if dashboard_permissions / can_approve_feedback / it_manager row missing yet.
do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'dashboard_permissions'
      and column_name = 'can_approve_feedback'
  ) then
    execute $c$
      comment on column public.dashboard_permissions.can_approve_feedback is
        'When true, management or IT may Approve/Deny guest feedback for live dashboards and public /reviews. Owner always can; IT role-slot defaults to granted.'
    $c$;

    update public.dashboard_permissions
    set can_approve_feedback = true,
        updated_at = now()
    where role = 'it_manager'
      and can_approve_feedback is distinct from true;
  end if;
end $$;

-- Index already exists from 20260335; recreate idempotently.
create index if not exists guest_feedback_approval_status_idx
  on public.guest_feedback (approval_status);
