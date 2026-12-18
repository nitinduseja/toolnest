import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, renderHook, act, waitFor } from '@testing-library/react';
import { CollectionRunnerModal } from './CollectionRunnerModal';
import { useCollectionsManager } from './useCollectionsManager';
import * as apiStorage from './apiStorage';
import * as runnerLogic from './collectionRunnerLogic';
import * as downloads from '@/lib/downloads';
import type { ApiRequest } from './types';

function makeReq(overrides: Partial<ApiRequest> = {}): ApiRequest {
  return {
    id: 'r1',
    name: 'Health Check',
    collectionName: 'Core',
    method: 'GET',
    url: 'https://api.example.com/health',
    params: [],
    headers: [],
    auth: { type: 'none' },
    bodyType: 'none',
    bodyContent: '',
    formParams: [],
    ...overrides,
  };
}

describe('useCollectionsManager', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(apiStorage, 'saveCollectionItem').mockResolvedValue(undefined);
    vi.spyOn(apiStorage, 'saveCollectionItems').mockResolvedValue(undefined);
    vi.spyOn(apiStorage, 'deleteCollectionItem').mockResolvedValue(undefined);
    vi.spyOn(apiStorage, 'deleteCollectionFolder').mockResolvedValue(undefined);
    vi.spyOn(apiStorage, 'renameCollectionFolder').mockResolvedValue(undefined);
  });

  it('manages saving, duplicating, renaming, deleting, importing, exporting, and runner modal state', async () => {
    const dlSpy = vi.spyOn(downloads, 'downloadFile').mockReturnValue(true);
    const baseReq = makeReq({ id: 'cur' });
    const { result } = renderHook(() => useCollectionsManager(baseReq));

    await act(async () => {
      await result.current.saveToCollection('Auth', 'Login');
    });
    expect(result.current.collections).toHaveLength(1);
    const savedId = result.current.collections[0].id;

    await act(async () => {
      await result.current.duplicateRequest(result.current.collections[0]);
    });
    expect(result.current.collections).toHaveLength(2);

    await act(async () => {
      await result.current.renameCollection('Auth', 'Identity');
    });
    expect(result.current.collections.every((c) => c.collectionName === 'Identity')).toBe(true);

    await act(async () => {
      await result.current.deleteRequest(savedId);
    });
    expect(result.current.collections).toHaveLength(1);

    await act(async () => {
      await result.current.importCollection([makeReq({ id: 'imp-1', collectionName: 'Imported' })]);
    });
    expect(result.current.collections).toHaveLength(2);

    act(() => {
      result.current.exportCollection('Identity!', result.current.collections);
      result.current.exportAll();
      result.current.openRunner('Identity', result.current.collections);
    });
    expect(dlSpy).toHaveBeenCalledTimes(2);
    expect(result.current.runnerState.isOpen).toBe(true);

    act(() => {
      result.current.closeRunner();
    });
    expect(result.current.runnerState.isOpen).toBe(false);

    await act(async () => {
      await result.current.deleteCollection('Identity');
    });
    expect(result.current.collections.some((c) => c.collectionName === 'Identity')).toBe(false);
  });
});

describe('CollectionRunnerModal', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns null when closed and executes collection requests when open', async () => {
    const onClose = vi.fn();
    const requests = [
      makeReq({ id: 'r1' }),
      makeReq({ id: 'r2', name: 'Fail Req', method: 'POST' }),
    ];

    const runSpy = vi
      .spyOn(runnerLogic, 'runCollectionSequence')
      .mockImplementation(async (_cfg, onItem) => {
        const res1 = {
          requestId: 'r1',
          requestName: 'Health Check',
          method: 'GET' as const,
          url: 'https://api.example.com/health',
          status: 200,
          statusText: 'OK',
          timeMs: 18,
          passed: true,
        };
        const res2 = {
          requestId: 'r2',
          requestName: 'Fail Req',
          method: 'POST' as const,
          url: 'https://api.example.com/health',
          status: 500,
          statusText: 'ERR',
          timeMs: 40,
          passed: false,
          error: 'Server error',
        };
        onItem?.(res1, 0);
        onItem?.(res2, 1);
        return {
          collectionName: 'Core',
          totalRequests: 2,
          passedRequests: 1,
          failedRequests: 1,
          totalTimeMs: 58,
          results: [res1, res2],
        };
      });

    const { container, rerender } = render(
      <CollectionRunnerModal
        isOpen={false}
        collectionName="Core"
        requests={requests}
        environment={null}
        onClose={onClose}
      />
    );
    expect(container.firstChild).toBeNull();

    rerender(
      <CollectionRunnerModal
        isOpen
        collectionName="Core"
        requests={requests}
        environment={{ id: 'e1', name: 'Prod', variables: [] }}
        onClose={onClose}
      />
    );

    await screen.findByText('1 Passed');
    expect(screen.getByText('Execution Finished')).toBeInTheDocument();
    expect(screen.getByText('1 Failed')).toBeInTheDocument();
    expect(screen.getByText('58 ms')).toBeInTheDocument();
    expect(screen.getByText('Server error')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Run Again/i }));
    await waitFor(() => expect(runSpy).toHaveBeenCalledTimes(2));

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalled();
  });
});
