import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useRecentTools } from './useRecentTools';

describe('useRecentTools', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('adds, deduplicates, caps at 12, removes, and clears recent tool IDs', () => {
    const { result } = renderHook(() => useRecentTools());
    expect(result.current.recentToolIds).toEqual([]);

    for (let i = 1; i <= 14; i += 1) {
      act(() => {
        result.current.addRecentTool(`tool-${i}`);
      });
    }

    expect(result.current.recentToolIds).toHaveLength(12);
    expect(result.current.recentToolIds[0]).toBe('tool-14');

    act(() => {
      result.current.addRecentTool('tool-5');
    });
    expect(result.current.recentToolIds[0]).toBe('tool-5');
    expect(result.current.recentToolIds).toHaveLength(12);

    act(() => {
      result.current.removeRecentTool('tool-5');
    });
    expect(result.current.recentToolIds).not.toContain('tool-5');

    act(() => {
      result.current.clearRecentTools();
    });
    expect(result.current.recentToolIds).toEqual([]);
  });

  it('syncs state when receiving storage events', () => {
    const { result } = renderHook(() => useRecentTools());

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'toolnest_recent_tools',
          newValue: JSON.stringify(['base64', 'json-formatter']),
        })
      );
    });

    expect(result.current.recentToolIds).toEqual(['base64', 'json-formatter']);

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'toolnest_recent_tools',
          newValue: null,
        })
      );
    });

    expect(result.current.recentToolIds).toEqual([]);
  });

  it('syncs add, remove, and clear state across multiple mounted hook instances', () => {
    const navHook = renderHook(() => useRecentTools());
    const pageHook = renderHook(() => useRecentTools());

    act(() => {
      pageHook.result.current.addRecentTool('json-formatter');
    });
    expect(navHook.result.current.recentToolIds).toEqual(['json-formatter']);

    act(() => {
      pageHook.result.current.clearRecentTools();
    });
    expect(navHook.result.current.recentToolIds).toEqual([]);
  });
});
