import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


class MigrationSecurityTest(unittest.TestCase):
    def test_authenticated_users_cannot_update_role(self) -> None:
        migration = (ROOT / 'supabase' / 'migrations' / '0001_auth_profiles.sql').read_text(encoding='utf-8')

        self.assertIn('revoke all on public.profiles from authenticated', migration)
        self.assertIn('grant update (display_name, course) on public.profiles to authenticated', migration)
        self.assertNotIn('grant update on public.profiles to authenticated', migration)


if __name__ == '__main__':
    unittest.main()
