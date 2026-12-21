# Review package — Task 1 (spec + quality)

Git is unavailable in this environment. This package is a snapshot of the complete files created by Task 1, equivalent to a full diff. No commit list exists.

## Files changed

- Create: `supabase/migrations/0002_profile_recommendations.sql` (new file, full contents below)
- Create: `backend/tests/test_phase2_migration.py` (new file, full contents below)

## snapshot: supabase/migrations/0002_profile_recommendations.sql

```sql
-- Phase 2: profile preferences and the verified recommendation catalogue.
create extension if not exists pgcrypto;

create table if not exists public.student_preferences (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique not null references public.profiles(id) on delete cascade,
  goal text not null check (goal in ('data_analyst', 'web_developer')),
  current_level text not null check (current_level in ('beginner', 'intermediate', 'advanced')),
  known_skills text[] not null default '{}',
  weekly_hours smallint not null check (weekly_hours between 1 and 40),
  format text not null check (format in ('video', 'article', 'course', 'interactive', 'any')),
  language text not null check (language in ('en', 'hi')),
  budget text not null check (budget in ('free_only', 'free_or_paid')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.student_preferences enable row level security;

revoke all on public.student_preferences from anon;
revoke all on public.student_preferences from authenticated;
grant select on public.student_preferences to authenticated;
grant insert (profile_id, goal, current_level, known_skills, weekly_hours, format, language, budget) on public.student_preferences to authenticated;
grant update (goal, current_level, known_skills, weekly_hours, format, language, budget) on public.student_preferences to authenticated;

drop policy if exists "student_preferences_select_own" on public.student_preferences;
create policy "student_preferences_select_own"
  on public.student_preferences for select
  to authenticated
  using (
    auth.uid() = (
      select p.auth_user_id from public.profiles p
      where p.id = student_preferences.profile_id
    )
  );

drop policy if exists "student_preferences_insert_own" on public.student_preferences;
create policy "student_preferences_insert_own"
  on public.student_preferences for insert
  to authenticated
  with check (
    auth.uid() = (
      select p.auth_user_id from public.profiles p
      where p.id = student_preferences.profile_id
    )
  );

drop policy if exists "student_preferences_update_own" on public.student_preferences;
create policy "student_preferences_update_own"
  on public.student_preferences for update
  to authenticated
  using (
    auth.uid() = (
      select p.auth_user_id from public.profiles p
      where p.id = student_preferences.profile_id
    )
  )
  with check (
    auth.uid() = (
      select p.auth_user_id from public.profiles p
      where p.id = student_preferences.profile_id
    )
  );

create table if not exists public.roadmap_templates (
  id uuid primary key default gen_random_uuid(),
  goal_key text unique not null,
  title text not null,
  description text,
  version text not null default '1.0',
  active boolean not null default true
);

create table if not exists public.roadmap_steps (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.roadmap_templates(id) on delete cascade,
  skill_key text not null,
  title text not null,
  sequence_no smallint not null check (sequence_no > 0),
  estimated_hours smallint not null check (estimated_hours > 0),
  prerequisite_keys text[] not null default '{}',
  unique (template_id, skill_key)
);

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  provider text not null,
  canonical_url text unique not null,
  skill_tags text[] not null default '{}',
  goal_tags text[] not null default '{}',
  level text not null check (level in ('beginner', 'intermediate', 'advanced')),
  format text not null check (format in ('video', 'article', 'course', 'interactive', 'any')),
  is_free boolean not null default true,
  estimated_hours smallint not null check (estimated_hours > 0),
  status text not null default 'active' check (status in ('active', 'inactive', 'broken', 'unverified')),
  last_verified_at date
);

revoke all on public.roadmap_templates from anon;
revoke all on public.roadmap_templates from authenticated;
grant select on public.roadmap_templates to authenticated;

revoke all on public.roadmap_steps from anon;
revoke all on public.roadmap_steps from authenticated;
grant select on public.roadmap_steps to authenticated;

revoke all on public.resources from anon;
revoke all on public.resources from authenticated;
grant select on public.resources to authenticated;

insert into public.roadmap_templates (goal_key, title, version, active)
values
  ('data_analyst', 'Data Analyst', '1.0', true),
  ('web_developer', 'Web Developer', '1.0', true)
on conflict (goal_key) do nothing;

insert into public.roadmap_steps (template_id, skill_key, title, sequence_no, estimated_hours, prerequisite_keys)
select t.id, s.skill_key, s.title, s.sequence_no, s.estimated_hours, s.prerequisite_keys
from public.roadmap_templates as t
join (
  values
    ('data_analyst', 'spreadsheet-fundamentals', 'Spreadsheet Fundamentals', 1, 6, array[]::text[]),
    ('data_analyst', 'sql', 'SQL', 2, 10, array['spreadsheet-fundamentals']::text[]),
    ('data_analyst', 'python-data-analysis', 'Python for Data Analysis', 3, 12, array['sql']::text[]),
    ('data_analyst', 'dashboarding', 'Dashboarding', 4, 8, array['python-data-analysis']::text[]),
    ('data_analyst', 'portfolio-project', 'Portfolio Project', 5, 16, array['dashboarding']::text[]),
    ('web_developer', 'html-css', 'HTML and CSS', 1, 8, array[]::text[]),
    ('web_developer', 'javascript', 'JavaScript', 2, 12, array['html-css']::text[]),
    ('web_developer', 'react', 'React', 3, 12, array['javascript']::text[]),
    ('web_developer', 'api-integration', 'API Integration', 4, 8, array['javascript']::text[]),
    ('web_developer', 'deploy-project', 'Deploy Project', 5, 6, array['react']::text[])
) as s (goal_key, skill_key, title, sequence_no, estimated_hours, prerequisite_keys)
  on s.goal_key = t.goal_key
on conflict (template_id, skill_key) do nothing;

insert into public.resources (
  title, provider, canonical_url, skill_tags, goal_tags,
  level, format, is_free, estimated_hours, status, last_verified_at
) values
  ('Python tutorial', 'Python Software Foundation', 'https://docs.python.org/3/tutorial/', array['python-data-analysis']::text[], array['data_analyst']::text[], 'beginner', 'article', true, 12, 'active', '2026-12-21'),
  ('SQLBolt — Learn SQL', 'SQLBolt', 'https://sqlbolt.com/', array['sql']::text[], array['data_analyst']::text[], 'beginner', 'interactive', true, 10, 'active', '2026-12-21'),
  ('Power BI training', 'Microsoft Learn', 'https://learn.microsoft.com/en-us/training/powerplatform/power-bi/', array['dashboarding']::text[], array['data_analyst']::text[], 'beginner', 'course', true, 8, 'active', '2026-12-21'),
  ('Excel help', 'Microsoft Support', 'https://support.microsoft.com/en-us/excel', array['spreadsheet-fundamentals']::text[], array['data_analyst']::text[], 'beginner', 'article', true, 6, 'active', '2026-12-21'),
  ('Learn React', 'React', 'https://react.dev/learn', array['react']::text[], array['web_developer']::text[], 'intermediate', 'course', true, 12, 'active', '2026-12-21'),
  ('JavaScript Guide', 'MDN', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide', array['javascript']::text[], array['web_developer']::text[], 'beginner', 'article', true, 12, 'active', '2026-12-21'),
  ('Learn web development', 'MDN', 'https://developer.mozilla.org/en-US/docs/Learn', array['html-css']::text[], array['web_developer']::text[], 'beginner', 'course', true, 8, 'active', '2026-12-21')
on conflict (canonical_url) do nothing;
```

## snapshot: backend/tests/test_phase2_migration.py

```python
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MIGRATION = ROOT / 'supabase' / 'migrations' / '0002_profile_recommendations.sql'

CANONICAL_URLS = [
    'https://docs.python.org/3/tutorial/',
    'https://sqlbolt.com/',
    'https://learn.microsoft.com/en-us/training/powerplatform/power-bi/',
    'https://support.microsoft.com/en-us/excel',
    'https://react.dev/learn',
    'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide',
    'https://developer.mozilla.org/en-US/docs/Learn',
]

PREFERENCE_FIELDS = 'goal, current_level, known_skills, weekly_hours, format, language, budget'


class Phase2MigrationTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.migration = MIGRATION.read_text(encoding='utf-8')

    def test_student_preferences_table_and_rls(self) -> None:
        self.assertIn('create table if not exists public.student_preferences', self.migration)
        self.assertIn(
            'profile_id uuid unique not null references public.profiles(id) on delete cascade',
            self.migration,
        )
        self.assertIn('alter table public.student_preferences enable row level security', self.migration)
        self.assertIn('create policy "student_preferences_select_own"', self.migration)

        policy = self.migration.split('create policy "student_preferences_select_own"', 1)[1].split(';', 1)[0]
        self.assertIn('auth.uid()', policy)
        self.assertIn('public.profiles', policy)

    def test_no_client_writes_to_identity_or_timestamp_columns(self) -> None:
        self.assertNotIn('update (id', self.migration)
        self.assertNotIn('update (profile_id', self.migration)
        self.assertIn(
            'grant update (' + PREFERENCE_FIELDS + ') on public.student_preferences to authenticated',
            self.migration,
        )

    def test_insert_grant_includes_profile_id_but_update_grant_does_not(self) -> None:
        self.assertIn(
            'grant insert (profile_id, ' + PREFERENCE_FIELDS + ') on public.student_preferences to authenticated',
            self.migration,
        )
        self.assertNotIn('update (profile_id', self.migration)

    def test_seed_statements_present(self) -> None:
        self.assertIn('insert into public.roadmap_templates', self.migration)
        self.assertIn('insert into public.roadmap_steps', self.migration)
        self.assertIn('insert into public.resources', self.migration)

    def test_all_canonical_urls_seeded(self) -> None:
        for url in CANONICAL_URLS:
            with self.subTest(url=url):
                self.assertIn(url, self.migration)

    def test_every_resource_seed_has_last_verified_at(self) -> None:
        block = self.migration.split('insert into public.resources', 1)[1].split(';', 1)[0]
        self.assertEqual(block.count("'2026-12-21'"), len(CANONICAL_URLS))


if __name__ == '__main__':
    unittest.main()
```
