import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  saveDocument,
  getDocument,
  listDocuments,
  deleteDocument,
  clearAllDocuments,
  SavedScanDocument,
} from './scannerDb';

function createScannerMockIndexedDb() {
  const store = new Map<string, SavedScanDocument>();

  const makeStore = () => ({
    put: (doc: SavedScanDocument) => {
      store.set(doc.id, doc);
      const req: Record<string, unknown> = {};
      queueMicrotask(() => (req.onsuccess as (() => void) | undefined)?.());
      return req;
    },
    get: (id: string) => {
      const req: Record<string, unknown> = { result: store.get(id) };
      queueMicrotask(() => (req.onsuccess as (() => void) | undefined)?.());
      return req;
    },
    getAll: () => {
      const req: Record<string, unknown> = { result: Array.from(store.values()) };
      queueMicrotask(() => (req.onsuccess as (() => void) | undefined)?.());
      return req;
    },
    delete: (id: string) => {
      store.delete(id);
      const req: Record<string, unknown> = {};
      queueMicrotask(() => (req.onsuccess as (() => void) | undefined)?.());
      return req;
    },
    clear: () => {
      store.clear();
      const req: Record<string, unknown> = {};
      queueMicrotask(() => (req.onsuccess as (() => void) | undefined)?.());
      return req;
    },
  });

  const db = {
    objectStoreNames: { contains: () => false },
    createObjectStore: vi.fn(),
    transaction: () => ({
      objectStore: () => makeStore(),
    }),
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

describe('scannerDb', () => {
  beforeEach(() => {
    vi.stubGlobal('indexedDB', createScannerMockIndexedDb());
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('saves, fetches, sorts by updatedAt, deletes, and clears scan documents', async () => {
    const older: SavedScanDocument = {
      id: 'scan_1',
      title: 'Receipt',
      createdAt: 1000,
      updatedAt: 2000,
      pages: [],
    };
    const newer: SavedScanDocument = {
      id: 'scan_2',
      title: 'Contract',
      createdAt: 3000,
      updatedAt: 5000,
      pages: [],
    };

    await saveDocument(older);
    await saveDocument(newer);

    expect(await getDocument('scan_1')).toEqual(older);
    expect(await getDocument('missing')).toBeNull();

    const list = await listDocuments();
    expect(list.map((d) => d.id)).toEqual(['scan_2', 'scan_1']);

    await deleteDocument('scan_1');
    expect((await listDocuments()).map((d) => d.id)).toEqual(['scan_2']);

    await clearAllDocuments();
    expect(await listDocuments()).toEqual([]);
  });
});
