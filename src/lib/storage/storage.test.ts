import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getStoredItem, setStoredItem, removeStoredItem } from './index';

describe('storage helpers', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('stores, retrieves, and removes JSON values cleanly', () => {
    expect(getStoredItem('missing_key', { count: 0 })).toEqual({ count: 0 });
    expect(setStoredItem('prefs', { theme: 'dark' })).toBe(true);
    expect(getStoredItem('prefs', { theme: 'light' })).toEqual({ theme: 'dark' });
    expect(removeStoredItem('prefs')).toBe(true);
    expect(getStoredItem('prefs', null)).toBeNull();
  });

  it('returns fallback on malformed JSON and false when storage throws', () => {
    localStorage.setItem('bad_json', '{invalid');
    expect(getStoredItem('bad_json', ['default'])).toEqual(['default']);

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(setStoredItem('blocked', 123)).toBe(false);

    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    expect(removeStoredItem('blocked')).toBe(false);
  });
});
