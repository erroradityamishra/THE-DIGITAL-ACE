import unittest

from fastapi.routing import APIRoute

from app.main import app


class Phase3LiteRoutesTest(unittest.TestCase):
    def test_only_enabled_phase_three_apis_are_registered(self) -> None:
        routes = {
            (route.path, method)
            for route in app.routes
            if isinstance(route, APIRoute)
            for method in route.methods or set()
        }

        self.assertIn(('/api/resources', 'GET'), routes)
        self.assertIn(('/api/profile', 'GET'), routes)
        self.assertIn(('/api/profile', 'PUT'), routes)
        self.assertIn(('/api/recommendations', 'GET'), routes)
        self.assertNotIn(('/api/mentor/chat', 'POST'), routes)
        self.assertNotIn(('/api/roadmap', 'GET'), routes)
        self.assertNotIn(('/api/progress', 'POST'), routes)


if __name__ == '__main__':
    unittest.main()
