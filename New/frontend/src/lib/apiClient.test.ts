import { describe, expect, it } from 'vitest';
import { handleMockApi } from './apiClient';

describe('handleMockApi', () => {
  it('serves profile, recommendations, roadmap and resources', async () => {
    const profile = await handleMockApi('/api/profile').json();
    expect(profile.preferences.goal).toBe('data_analyst');

    const recommendations = await handleMockApi('/api/recommendations').json();
    expect(recommendations.items.length).toBeGreaterThan(0);

    const roadmap = await handleMockApi('/api/roadmap').json();
    expect(roadmap.steps.length).toBeGreaterThan(0);

    const resources = await handleMockApi('/api/resources?skill=sql').json();
    expect(resources.length).toBeGreaterThan(0);
    expect(resources.every((item: { skill_tags: string[] }) => item.skill_tags.includes('sql'))).toBe(true);
  });

  it('updates profile preferences and roadmap progress', async () => {
    const profile = await handleMockApi('/api/profile', {
      method: 'PUT',
      body: JSON.stringify({ goal: 'web_developer', weekly_hours: 8 }),
    }).json();
    expect(profile.preferences.goal).toBe('web_developer');
    expect(profile.preferences.weekly_hours).toBe(8);

    const roadmap = await handleMockApi('/api/progress', {
      method: 'POST',
      body: JSON.stringify({ step_id: 'step-3', status: 'completed' }),
    }).json();
    expect(roadmap.steps.find((step: { id: string }) => step.id === 'step-3').status).toBe('completed');
    expect(roadmap.completion_percentage).toBe(50);
  });

  it('returns grounded mentor responses and 404 for unknown routes', async () => {
    const mentor = await handleMockApi('/api/mentor/chat', {
      method: 'POST',
      body: JSON.stringify({ message: 'Explain SQL joins' }),
    }).json();
    expect(mentor.sources.length).toBeGreaterThan(0);

    const missing = handleMockApi('/api/does-not-exist');
    expect(missing.status).toBe(404);
  });
});
