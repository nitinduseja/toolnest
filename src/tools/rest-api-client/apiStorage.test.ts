import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  saveHistoryItem,
  getHistoryItems,
  clearHistory,
  saveCollectionItem,
  getCollectionItems,
  saveCollectionItems,
  deleteCollectionItem,
  deleteCollectionFolder,
  renameCollectionFolder,
  saveEnvironments,
  getEnvironments,
  clearAllRestApiData,
} from './apiStorage';
import { ApiRequest, Environment, HistoryItem } from './types';

function createMockIndexedDb() {
  const stores: Record<string, Map<string, Record<string, unknown>>> = {
    history: new Map(),
    collections: new Map(),
    environments: new Map(),
  };

  const makeStore = (name: string) => ({
    put: (val: Record<string, unknown>) => {
      stores[name].set(String(val.id), val);
      const req: Record<string, unknown> = {};
      queueMicrotask(() => (req.onsuccess as (() => void) | undefined)?.());
      return req;
    },
    getAll: () => {
      const req: Record<string, unknown> = { result: Array.from(stores[name].values()) };
      queueMicrotask(() => (req.onsuccess as (() => void) | undefined)?.());
      return req;
    },
    delete: (key: string) => {
      stores[name].delete(key);
      const req: Record<string, unknown> = {};
      queueMicrotask(() => (req.onsuccess as (() => void) | undefined)?.());
      return req;
    },
    clear: () => {
      stores[name].clear();
      const req: Record<string, unknown> = {};
      queueMicrotask(() => (req.onsuccess as (() => void) | undefined)?.());
      return req;
    },
  });

  const db = {
    objectStoreNames: { contains: () => true },
    createObjectStore: vi.fn(),
    transaction: (storeNames: string | string[]) => {
      void storeNames;
      const tx: Record<string, unknown> = {
        objectStore: (name: string) => makeStore(name),
      };
      queueMicrotask(() => (tx.oncomplete as (() => void) | undefined)?.());
      return tx;
    },
  };

  return {
    open: vi.fn(() => {
      const req: Record<string, unknown> = { result: db };
      queueMicrotask(() => {
        (req.onupgradeneeded as (() => void) | undefined)?.();
        (req.onsuccess as (() => void) | undefined)?.();
      });
      return req;
    }),
  };
}

describe('apiStorage', () => {
  beforeEach(() => {
    vi.stubGlobal('indexedDB', createMockIndexedDb());
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('saves, sorts newest first, caps to 50 items, and clears history', async () => {
    for (let i = 1; i <= 55; i += 1) {
      const entry: HistoryItem = {
        id: `h_${i}`,
        timestamp: i * 1000,
        request: {
          id: `req_${i}`,
          name: `Req ${i}`,
          method: 'GET',
          url: `https://example.com/${i}`,
          params: [],
          headers: [],
          bodyType: 'none',
          bodyContent: '',
          formParams: [],
          auth: { type: 'none' },
        },
        responseSummary: {
          status: 200,
          timeMs: 12,
        },
      };
      await saveHistoryItem(entry);
    }

    const history = await getHistoryItems();
    expect(history).toHaveLength(50);
    expect(history[0].id).toBe('h_55');

    await clearHistory();
    expect(await getHistoryItems()).toEqual([]);
  });

  it('manages collections, folder renames, folder deletions, environments, and full purge', async () => {
    const baseReq = (id: string, collectionName?: string): ApiRequest => ({
      id,
      name: id,
      collectionName,
      method: 'GET',
      url: 'https://api.example.com',
      params: [],
      headers: [],
      bodyType: 'none',
      bodyContent: '',
      formParams: [],
      auth: { type: 'none' },
    });

    await saveCollectionItem(baseReq('c1', 'Auth'));
    await saveCollectionItems([baseReq('c2', 'Auth'), baseReq('c3')]);
    expect(await getCollectionItems()).toHaveLength(3);

    await renameCollectionFolder('Auth', 'Security');
    const renamed = await getCollectionItems();
    expect(renamed.filter((r) => r.collectionName === 'Security')).toHaveLength(2);

    await deleteCollectionItem('c1');
    expect(await getCollectionItems()).toHaveLength(2);

    await deleteCollectionFolder('Default Collection');
    expect(await getCollectionItems()).toHaveLength(1);

    const envs: Environment[] = [{ id: 'env_1', name: 'Prod', variables: [] }];
    await saveEnvironments(envs);
    expect(await getEnvironments()).toEqual(envs);

    await clearAllRestApiData();
    expect(await getCollectionItems()).toEqual([]);
    expect(await getEnvironments()).toEqual([]);
  });
});
