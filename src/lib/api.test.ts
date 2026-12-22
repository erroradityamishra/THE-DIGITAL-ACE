import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiFetch } from './api';

afterEach(() => vi.unstubAllGlobals());

describe('apiFetch', () => {
  it('adds a bearer token when one is available', async () => {
    const request = vi.fn().mockResolvedValue(new Response('{"ok":true}', { status: 200 }));
    vi.stubGlobal('fetch', request);

    await expect(apiFetch('/api/profile', async () => 'access-token')).resolves.toEqual({ ok: true });
    expect(new Headers(request.mock.calls[0][1].headers).get('Authorization')).toBe('Bearer access-token');
  });

  it('leaves authorization unset when there is no token', async () => {
    const request = vi.fn().mockResolvedValue(new Response('{"ok":true}', { status: 200 }));
    vi.stubGlobal('fetch', request);

    await apiFetch('/api/profile', async () => null);
    expect(new Headers(request.mock.calls[0][1].headers).has('Authorization')).toBe(false);
  });

  it('throws the response detail for string and list errors', async () => {
    const request = vi
      .fn()
      .mockResolvedValueOnce(new Response('{"detail":"Not authorized"}', { status: 401 }))
      .mockResolvedValueOnce(new Response('{"detail":[{"msg":"weekly_hours is invalid"}]}', { status: 422 }));
    vi.stubGlobal('fetch', request);

    await expect(apiFetch('/api/profile', async () => null)).rejects.toThrow('Not authorized');
    await expect(apiFetch('/api/profile', async () => null)).rejects.toThrow('weekly_hours is invalid');
  });
});
