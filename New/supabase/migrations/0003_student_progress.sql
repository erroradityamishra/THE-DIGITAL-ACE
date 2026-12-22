-- Persist only owner-scoped roadmap completion state.
create table if not exists public.student_progress (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  roadmap_step_id uuid not null references public.roadmap_steps(id) on delete cascade,
  status text not null default 'not_started' check (status in ('not_started', 'completed')),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (profile_id, roadmap_step_id)
);

create index if not exists student_progress_profile_id_idx on public.student_progress(profile_id);

alter table public.student_progress enable row level security;

revoke all on public.student_progress from anon;
revoke all on public.student_progress from authenticated;
grant select on public.student_progress to authenticated;
grant insert (profile_id, roadmap_step_id, status) on public.student_progress to authenticated;
grant update (status) on public.student_progress to authenticated;

drop policy if exists "student_progress_select_own" on public.student_progress;
create policy "student_progress_select_own"
  on public.student_progress for select
  to authenticated
  using (
    auth.uid() = (
      select p.auth_user_id from public.profiles p
      where p.id = student_progress.profile_id
    )
  );

drop policy if exists "student_progress_insert_own" on public.student_progress;
create policy "student_progress_insert_own"
  on public.student_progress for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.profiles p
      join public.student_preferences pref on pref.profile_id = p.id
      join public.roadmap_steps rs on rs.id = student_progress.roadmap_step_id
      join public.roadmap_templates rt on rt.id = rs.template_id
      where p.id = student_progress.profile_id
        and p.auth_user_id = auth.uid()
        and rt.goal_key = pref.goal
    )
  );

drop policy if exists "student_progress_update_own" on public.student_progress;
create policy "student_progress_update_own"
  on public.student_progress for update
  to authenticated
  using (
    auth.uid() = (
      select p.auth_user_id from public.profiles p
      where p.id = student_progress.profile_id
    )
  )
  with check (
    exists (
      select 1
      from public.profiles p
      join public.student_preferences pref on pref.profile_id = p.id
      join public.roadmap_steps rs on rs.id = student_progress.roadmap_step_id
      join public.roadmap_templates rt on rt.id = rs.template_id
      where p.id = student_progress.profile_id
        and p.auth_user_id = auth.uid()
        and rt.goal_key = pref.goal
    )
  );

create or replace function public.set_student_progress_timestamps()
returns trigger
language plpgsql
as $$
begin
  new.completed_at := case
    when new.status = 'completed' then coalesce(new.completed_at, now())
    else null
  end;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists student_progress_set_timestamps on public.student_progress;
create trigger student_progress_set_timestamps
  before insert or update on public.student_progress
  for each row execute function public.set_student_progress_timestamps();
