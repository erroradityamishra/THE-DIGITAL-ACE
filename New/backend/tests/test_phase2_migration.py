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

    def test_resource_schema_and_seed_include_curated_content_snippets(self) -> None:
        self.assertIn('content_snippet text', self.migration)
        block = self.migration.split('insert into public.resources', 1)[1].split(';', 1)[0]
        self.assertIn('content_snippet', block.split(') values', 1)[0])
        self.assertEqual(block.count("'Python is an easy to learn"), 1)
        self.assertEqual(block.count("'Welcome to SQLBolt, a series of interactive lessons"), 1)
        self.assertEqual(block.count("'Learn how to connect to and visualize data, growing skills"), 1)
        self.assertEqual(block.count("'Find a value in a table or range by row and return a matching result.'"), 1)
        self.assertEqual(block.count("A component is a piece of the UI (user interface)"), 1)
        self.assertEqual(block.count("'The JavaScript Guide shows you how to use JavaScript"), 1)
        self.assertEqual(block.count("'This resource provides a structured set of tutorials teaching the essential skills and practices"), 1)

    def test_existing_resource_tables_get_the_same_snippet_migration(self) -> None:
        upgrade = (ROOT / 'supabase' / 'migrations' / '0004_resource_content_snippets.sql').read_text(encoding='utf-8')
        self.assertIn('add column if not exists content_snippet text', upgrade)
        self.assertIn('update public.resources', upgrade)
        for url in CANONICAL_URLS:
            with self.subTest(url=url):
                self.assertIn(url, upgrade)


if __name__ == '__main__':
    unittest.main()
