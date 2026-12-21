import { describe, expect, it, vi } from 'vitest';
import { handleFocusTrap } from './focus';

const fakeContainer = (items: Array<{ focus: () => void }>): HTMLElement =>
  ({ querySelectorAll: () => items }) as unknown as HTMLElement;

const fakeKeyEvent = (key: string, shiftKey = false): KeyboardEvent =>
  ({ key, shiftKey, preventDefault: vi.fn() }) as unknown as KeyboardEvent;

describe('handleFocusTrap', () => {
  it('wraps Tab from the last element to the first', () => {
    const first = { focus: vi.fn() };
    const last = { focus: vi.fn() };
    const event = fakeKeyEvent('Tab');

    handleFocusTrap(event, fakeContainer([first, last]), last as unknown as Element);

    expect(event.preventDefault).toHaveBeenCalled();
    expect(first.focus).toHaveBeenCalled();
  });

  it('wraps Shift+Tab from the first element to the last', () => {
    const first = { focus: vi.fn() };
    const last = { focus: vi.fn() };
    const event = fakeKeyEvent('Tab', true);

    handleFocusTrap(event, fakeContainer([first, last]), first as unknown as Element);

    expect(event.preventDefault).toHaveBeenCalled();
    expect(last.focus).toHaveBeenCalled();
  });
});
