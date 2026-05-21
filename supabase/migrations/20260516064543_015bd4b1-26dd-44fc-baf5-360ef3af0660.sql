
-- REPORTS
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null,
  target_type text not null check (target_type in ('topic','post','user')),
  target_id uuid not null,
  reason text not null,
  status text not null default 'open' check (status in ('open','resolved','dismissed')),
  resolved_by uuid,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);
create index reports_status_idx on public.reports(status);
create index reports_target_idx on public.reports(target_type, target_id);

alter table public.reports enable row level security;

create policy "Auth users create reports"
  on public.reports for insert
  with check (auth.uid() = reporter_id);

create policy "Own or mod read reports"
  on public.reports for select
  using (
    auth.uid() = reporter_id
    or public.has_role(auth.uid(),'moderator')
    or public.has_role(auth.uid(),'admin')
  );

create policy "Mods update reports"
  on public.reports for update
  using (public.has_role(auth.uid(),'moderator') or public.has_role(auth.uid(),'admin'));

create policy "Admins delete reports"
  on public.reports for delete
  using (public.has_role(auth.uid(),'admin'));

-- MODERATION LOGS
create table public.moderation_logs (
  id uuid primary key default gen_random_uuid(),
  moderator_id uuid not null,
  action text not null,
  target_type text not null,
  target_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index moderation_logs_created_at_idx on public.moderation_logs(created_at desc);
create index moderation_logs_moderator_idx on public.moderation_logs(moderator_id);

alter table public.moderation_logs enable row level security;

create policy "Mods read logs"
  on public.moderation_logs for select
  using (public.has_role(auth.uid(),'moderator') or public.has_role(auth.uid(),'admin'));

create policy "Mods write logs"
  on public.moderation_logs for insert
  with check (
    auth.uid() = moderator_id
    and (public.has_role(auth.uid(),'moderator') or public.has_role(auth.uid(),'admin'))
  );
