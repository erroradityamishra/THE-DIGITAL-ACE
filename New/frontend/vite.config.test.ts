import { describe, expect, it } from 'vitest';
import config from './vite.config';

describe('Vite development server', () => {
  it('proxies API calls to the local backend without changing the existing app setup', () => {
    expect(config.server?.proxy).toEqual({ '/api': 'http://localhost:8000' });
    expect(config.server?.port).toBe(5173);
    expect(config.envDir).toBe('..');
  });
});
