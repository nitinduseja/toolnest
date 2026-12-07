import { useState, useEffect, useCallback } from 'react';
import { getStoredItem, setStoredItem, removeStoredItem } from '@/lib/storage';

const RECENT_TOOLS_KEY = 'toolnest_recent_tools';
const RECENT_TOOLS_SYNC_EVENT = 'toolnest:recent-tools-updated';
const MAX_RECENT_ITEMS = 12;

function commitRecentToolsUpdate(
  updated: string[],
  setRecentToolIds: React.Dispatch<React.SetStateAction<string[]>>
): void {
  if (updated.length === 0) {
    removeStoredItem(RECENT_TOOLS_KEY);
  } else {
    setStoredItem(RECENT_TOOLS_KEY, updated);
  }
  setRecentToolIds(updated);
  window.dispatchEvent(new CustomEvent<string[]>(RECENT_TOOLS_SYNC_EVENT, { detail: updated }));
}

export function useRecentTools() {
  const [recentToolIds, setRecentToolIds] = useState<string[]>(() =>
    getStoredItem<string[]>(RECENT_TOOLS_KEY, [])
  );

  const addRecentTool = useCallback((toolId: string) => {
    const current = getStoredItem<string[]>(RECENT_TOOLS_KEY, []);
    const filtered = current.filter((id) => id !== toolId);
    const updated = [toolId, ...filtered].slice(0, MAX_RECENT_ITEMS);
    commitRecentToolsUpdate(updated, setRecentToolIds);
  }, []);

  const removeRecentTool = useCallback((toolId: string) => {
    const current = getStoredItem<string[]>(RECENT_TOOLS_KEY, []);
    const updated = current.filter((id) => id !== toolId);
    commitRecentToolsUpdate(updated, setRecentToolIds);
  }, []);

  const clearRecentTools = useCallback(() => {
    commitRecentToolsUpdate([], setRecentToolIds);
  }, []);

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === RECENT_TOOLS_KEY || e.key === null) {
        if (!e.newValue) {
          setRecentToolIds([]);
        } else {
          try {
            setRecentToolIds(JSON.parse(e.newValue));
          } catch {
            // ignore
          }
        }
      }
    };
    const handleLocalSync = (e: Event) => {
      const custom = e as CustomEvent<string[]>;
      if (Array.isArray(custom.detail)) {
        setRecentToolIds(custom.detail);
      }
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener(RECENT_TOOLS_SYNC_EVENT, handleLocalSync);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(RECENT_TOOLS_SYNC_EVENT, handleLocalSync);
    };
  }, []);

  return { recentToolIds, addRecentTool, removeRecentTool, clearRecentTools };
}
