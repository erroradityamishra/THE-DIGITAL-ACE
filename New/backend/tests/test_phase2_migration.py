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
