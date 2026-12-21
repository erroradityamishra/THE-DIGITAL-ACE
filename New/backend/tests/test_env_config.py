import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


class EnvConfigTest(unittest.TestCase):
    def test_vite_loads_root_env_file(self) -> None:
        config = (ROOT / 'frontend' / 'vite.config.ts').read_text(encoding='utf-8')
        self.assertIn('envDir', config)

    def test_backend_loads_root_env_file(self) -> None:
        config = (ROOT / 'backend' / 'app' / 'core' / 'config.py').read_text(encoding='utf-8')
        self.assertIn('ENV_FILE', config)
        self.assertIn('parents[3]', config)


if __name__ == '__main__':
    unittest.main()
