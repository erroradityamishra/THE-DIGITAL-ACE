from dataclasses import dataclass
from datetime import datetime, timedelta, timezone


WEIGHTS: dict[str, int] = {
    'goal': 25,
    'skill_gap': 25,
    'level': 20,
    'time': 15,
    'format': 10,
    'budget': 5,
}
MAX_VERIFICATION_AGE_DAYS: int = 365

LEVELS = ('beginner', 'intermediate', 'advanced')
GOAL_LABELS = {'data_analyst': 'Data Analyst', 'web_developer': 'Web Developer'}


@dataclass(frozen=True)
class ScoredResource:
    id: str
    title: str
    provider: str
    canonical_url: str
    level: str
    format: str
    is_free: bool
    estimated_hours: int
    score: int
    breakdown: dict[str, int]
    reasons: list[str]


def _utc(value: datetime) -> datetime:
    return value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value.astimezone(timezone.utc)


def _verified_at(value: object) -> datetime | None:
    if value is None:
        return None
    try:
        parsed = datetime.fromisoformat(str(value).replace('Z', '+00:00'))
    except (TypeError, ValueError):
        return None
    return _utc(parsed)


def recommend(
    preferences: dict,
    steps: list[dict],
    resources: list[dict],
    *,
    now: datetime,
) -> list[ScoredResource]:
    current_time = _utc(now)
    verification_cutoff = current_time - timedelta(days=MAX_VERIFICATION_AGE_DAYS)
    known_skills = set(preferences['known_skills'])
    skill_labels = {step['skill_key']: step.get('title', step['skill_key'].replace('-', ' ').title()) for step in steps}
    unmet_skills = {step['skill_key'] for step in steps} - known_skills
    level_index = {level: index for index, level in enumerate(LEVELS)}
    current_level = preferences['current_level']
    scored: list[ScoredResource] = []

    for resource in resources:
        verified_at = _verified_at(resource.get('last_verified_at'))
        if (
            resource.get('status') != 'active'
            or verified_at is None
            or verified_at < verification_cutoff
            or (preferences['budget'] == 'free_only' and not resource['is_free'])
        ):
            continue

        skill_tags = set(resource['skill_tags'])
        covered_unmet = skill_tags & unmet_skills
        components = {
            'goal': WEIGHTS['goal'] if preferences['goal'] in resource['goal_tags'] else 0,
            'skill_gap': WEIGHTS['skill_gap'] if covered_unmet else 0,
            'level': 0,
            'time': 0,
            'format': 0,
            'budget': WEIGHTS['budget'] if resource['is_free'] else 0,
        }
        resource_level = resource['level']
        if current_level in level_index and resource_level in level_index:
            distance = abs(level_index[current_level] - level_index[resource_level])
            components['level'] = WEIGHTS['level'] if distance == 0 else (WEIGHTS['level'] // 2 if distance == 1 else 0)
        if resource['estimated_hours'] <= preferences['weekly_hours']:
            components['time'] = WEIGHTS['time']
        elif resource['estimated_hours'] <= 2 * preferences['weekly_hours']:
            components['time'] = 8
        if resource['format'] == 'any' or preferences['format'] == 'any' or resource['format'] == preferences['format']:
            components['format'] = WEIGHTS['format']

        reasons: list[str] = []
        for component, points in components.items():
            if points:
                if component == 'goal':
                    reasons.append(f"Matches your {GOAL_LABELS.get(preferences['goal'], preferences['goal'])} goal")
                elif component == 'skill_gap':
                    labels = ', '.join(skill_labels[skill] for skill in sorted(covered_unmet))
                    reasons.append(f"Covers {labels}, which you haven't marked as known")
                elif component == 'level':
                    if points == WEIGHTS['level']:
                        reasons.append(f'Matches your {current_level} level')
                    else:
                        reasons.append(f'One level away from your {current_level} level')
                elif component == 'time':
                    if points == WEIGHTS['time']:
                        reasons.append('Fits within your weekly time budget')
                    else:
                        reasons.append('Fits within twice your weekly time budget')
                elif component == 'format':
                    reasons.append(f"Matches your preferred {preferences['format']} format")
                elif component == 'budget':
                    reasons.append('Free resource')
            elif component == 'skill_gap' and skill_tags and skill_tags.issubset(known_skills):
                reasons.append('Covers no unmet skill')

        breakdown = {component: components[component] for component in WEIGHTS}
        scored.append(
            ScoredResource(
                id=resource['id'],
                title=resource['title'],
                provider=resource['provider'],
                canonical_url=resource['canonical_url'],
                level=resource['level'],
                format=resource['format'],
                is_free=resource['is_free'],
                estimated_hours=resource['estimated_hours'],
                score=sum(breakdown.values()),
                breakdown=breakdown,
                reasons=reasons,
            )
        )

    scored.sort(
        key=lambda item: (
            -item.score,
            -item.breakdown['goal'],
            -item.breakdown['skill_gap'],
            -item.breakdown['level'],
            -item.breakdown['time'],
            -item.breakdown['format'],
            -item.breakdown['budget'],
            item.canonical_url,
        )
    )
    return scored[:5]
