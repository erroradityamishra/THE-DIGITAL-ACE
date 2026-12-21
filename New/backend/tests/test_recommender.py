import unittest
from datetime import datetime, timedelta, timezone

from app.services.recommender import MAX_VERIFICATION_AGE_DAYS, WEIGHTS, recommend


NOW = datetime(2026, 12, 21, tzinfo=timezone.utc)
PREFERENCES = {
    'goal': 'data_analyst',
    'current_level': 'beginner',
    'known_skills': [],
    'weekly_hours': 5,
    'format': 'video',
    'budget': 'free_only',
}
STEPS = [{'skill_key': 'sql', 'title': 'SQL'}]


def resource(**overrides):
    return {
        'id': 'resource-1',
        'title': 'SQL for beginners',
        'provider': 'Example',
        'canonical_url': 'https://example.com/sql',
        'skill_tags': ['sql'],
        'goal_tags': ['data_analyst'],
        'level': 'beginner',
        'format': 'video',
        'is_free': True,
        'estimated_hours': 5,
        'status': 'active',
        'last_verified_at': '2026-12-21',
        **overrides,
    }


class RecommenderTest(unittest.TestCase):
    def test_weights_match_the_contract(self) -> None:
        self.assertEqual(sum(WEIGHTS.values()), 100)
        self.assertEqual(
            WEIGHTS,
            {'goal': 25, 'skill_gap': 25, 'level': 20, 'time': 15, 'format': 10, 'budget': 5},
        )
        self.assertEqual(MAX_VERIFICATION_AGE_DAYS, 365)

    def test_matching_resource_gets_full_score_and_ordered_reasons(self) -> None:
        [result] = recommend(PREFERENCES, STEPS, [resource()], now=NOW)

        self.assertEqual(result.score, 100)
        self.assertEqual(
            result.breakdown,
            {'goal': 25, 'skill_gap': 25, 'level': 20, 'time': 15, 'format': 10, 'budget': 5},
        )
        self.assertEqual(len(result.reasons), 6)
        self.assertEqual(
            result.reasons,
            [
                'Matches your Data Analyst goal',
                "Covers SQL, which you haven't marked as known",
                'Matches your beginner level',
                'Fits within your weekly time budget',
                'Matches your preferred video format',
                'Free resource',
            ],
        )

    def test_known_skill_has_no_skill_gap_and_explains_that_no_skill_is_unmet(self) -> None:
        preferences = {**PREFERENCES, 'known_skills': ['sql']}
        [result] = recommend(preferences, STEPS, [resource()], now=NOW)

        self.assertEqual(result.breakdown['skill_gap'], 0)
        self.assertTrue(any('no unmet skill' in reason.lower() for reason in result.reasons))

    def test_level_time_format_and_budget_rules(self) -> None:
        cases = [
            ('exact level', {'level': 'beginner'}, PREFERENCES, 'level', 20),
            ('adjacent level', {'level': 'intermediate'}, PREFERENCES, 'level', 10),
            ('two levels away', {'level': 'advanced'}, PREFERENCES, 'level', 0),
            ('within time', {'estimated_hours': 5}, PREFERENCES, 'time', 15),
            ('within twice the time', {'estimated_hours': 10}, PREFERENCES, 'time', 8),
            ('beyond twice the time', {'estimated_hours': 11}, PREFERENCES, 'time', 0),
            ('matching format', {'format': 'video'}, PREFERENCES, 'format', 10),
            ('resource format any', {'format': 'any'}, PREFERENCES, 'format', 10),
            ('preference format any', {'format': 'article'}, {**PREFERENCES, 'format': 'any'}, 'format', 10),
            ('non-matching format', {'format': 'article'}, PREFERENCES, 'format', 0),
            ('free resource', {'is_free': True}, PREFERENCES, 'budget', 5),
            ('paid is allowed', {'is_free': False}, {**PREFERENCES, 'budget': 'free_or_paid'}, 'budget', 0),
        ]
        for name, changes, preferences, component, expected in cases:
            with self.subTest(name=name):
                [result] = recommend(preferences, STEPS, [resource(**changes)], now=NOW)
                self.assertEqual(result.breakdown[component], expected)

    def test_hard_exclusions_include_status_freshness_and_budget(self) -> None:
        stale = (NOW - timedelta(days=366)).date().isoformat()
        candidates = [
            resource(id='inactive', status='inactive'),
            resource(id='unverified', last_verified_at=None),
            resource(id='stale', last_verified_at=stale),
            resource(id='unparseable', last_verified_at='not-a-date'),
            resource(id='paid', is_free=False),
        ]

        self.assertEqual(recommend(PREFERENCES, STEPS, candidates, now=NOW), [])

    def test_verification_exactly_365_days_old_is_eligible(self) -> None:
        verified = (NOW - timedelta(days=365)).date().isoformat()

        [result] = recommend(PREFERENCES, STEPS, [resource(last_verified_at=verified)], now=NOW)

        self.assertEqual(result.id, 'resource-1')

    def test_non_matching_goal_is_eligible_with_zero_goal_score(self) -> None:
        [result] = recommend(PREFERENCES, STEPS, [resource(goal_tags=['web_developer'])], now=NOW)

        self.assertEqual(result.breakdown['goal'], 0)

    def test_equal_scores_sort_by_url_and_results_are_capped_at_five(self) -> None:
        resources = [resource(id=str(i), canonical_url=f'https://example.com/{i}') for i in range(7)]

        results = recommend(PREFERENCES, STEPS, resources, now=NOW)

        self.assertEqual(len(results), 5)
        self.assertEqual(
            [result.canonical_url for result in results],
            [f'https://example.com/{i}' for i in range(5)],
        )

    def test_score_tie_prefers_goal_match_before_skill_gap(self) -> None:
        results = recommend(
            PREFERENCES,
            STEPS,
            [
                resource(id='skill', canonical_url='https://example.com/a', goal_tags=['web_developer']),
                resource(id='goal', canonical_url='https://example.com/z', skill_tags=[]),
            ],
            now=NOW,
        )

        self.assertEqual([result.id for result in results], ['goal', 'skill'])
        self.assertEqual([result.score for result in results], [75, 75])

    def test_unmet_skills_come_from_roadmap_steps_minus_known_skills(self) -> None:
        preferences = {**PREFERENCES, 'known_skills': ['sql']}
        steps = [
            {'skill_key': 'sql', 'title': 'SQL'},
            {'skill_key': 'python-data-analysis', 'title': 'Python for Data Analysis'},
        ]
        [result] = recommend(
            preferences,
            steps,
            [resource(skill_tags=['python-data-analysis'])],
            now=NOW,
        )

        self.assertEqual(result.breakdown['skill_gap'], 25)
        self.assertTrue(any('Python for Data Analysis' in reason for reason in result.reasons))


if __name__ == '__main__':
    unittest.main()
