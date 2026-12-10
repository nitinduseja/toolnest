import { describe, it, expect, vi, afterEach } from 'vitest';
import { executeApiRequest } from './requestExecutorLogic';
import { ApiRequest } from './types';

function makeBaseRequest(overrides: Partial<ApiRequest> = {}): ApiRequest {
  return {
    id: 'req_1',
    name: 'Test Request',
    method: 'POST',
    url: 'https://api.example.com/items',
    params: [],
    headers: [],
    bodyType: 'none',
    bodyContent: '',
    formParams: [],
    auth: { type: 'none' },
    ...overrides,
  };
}

describe('requestExecutorLogic', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('sends bearer auth, JSON default header, and parses JSON responses', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      status: 201,
      statusText: 'Created',
      headers: new Headers({ 'content-type': 'application/json' }),
      text: async () => '{"ok":true}',
    });
    vi.stubGlobal('fetch', fetchMock);

    const res = await executeApiRequest(
      makeBaseRequest({
        auth: { type: 'bearer', bearerToken: ' secret-token ' },
        bodyType: 'json',
        bodyContent: '{"hello":"world"}',
        headers: [{ id: 'h1', key: 'X-Custom', value: 'yes', enabled: true }],
      })
    );

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.example.com/items',
      expect.objectContaining({
        method: 'POST',
        body: '{"hello":"world"}',
        headers: {
          'X-Custom': 'yes',
          Authorization: 'Bearer secret-token',
          'Content-Type': 'application/json',
        },
      })
    );
    expect(res.status).toBe(201);
    expect(res.isJson).toBe(true);
    expect(res.headers['content-type']).toBe('application/json');
  });

  it('supports basic auth, query API key, form body, and plain-text responses', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      status: 200,
      statusText: '',
      headers: new Headers(),
      text: async () => 'plain text output',
    });
    vi.stubGlobal('fetch', fetchMock);

    const res = await executeApiRequest(
      makeBaseRequest({
        method: 'PUT',
        url: 'https://api.example.com/items?existing=1',
        auth: {
          type: 'apikey',
          apiKeyLocation: 'query',
          apiKeyName: 'token',
          apiKeyValue: 'abc 123',
        },
        bodyType: 'form',
        formParams: [
          { id: 'f1', key: 'alpha', value: '1', enabled: true },
          { id: 'f2', key: 'skip', value: '2', enabled: false },
        ],
      })
    );

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.example.com/items?existing=1&token=abc%20123',
      expect.objectContaining({
        method: 'PUT',
        body: 'alpha=1',
      })
    );
    expect(res.statusText).toBe('200');
    expect(res.isJson).toBe(false);

    // Basic auth + header API key branches + GET omitting body
    await executeApiRequest(
      makeBaseRequest({
        method: 'GET',
        bodyType: 'raw',
        bodyContent: 'ignored-for-get',
        auth: { type: 'basic', basicUser: 'alice', basicPassword: 'pw' },
      })
    );
    expect(fetchMock).toHaveBeenLastCalledWith(
      'https://api.example.com/items',
      expect.objectContaining({
        body: null,
        headers: expect.objectContaining({
          Authorization: `Basic ${btoa('alice:pw')}`,
        }),
      })
    );

    await executeApiRequest(
      makeBaseRequest({
        bodyType: 'raw',
        bodyContent: 'raw-data',
        auth: {
          type: 'apikey',
          apiKeyLocation: 'header',
          apiKeyName: 'X-API-Key',
          apiKeyValue: 'k1',
        },
      })
    );
    expect(fetchMock).toHaveBeenLastCalledWith(
      'https://api.example.com/items',
      expect.objectContaining({
        body: 'raw-data',
        headers: expect.objectContaining({ 'X-API-Key': 'k1' }),
      })
    );
  });

  it('classifies Failed to fetch errors as CORS/network errors and generic errors safely', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Failed to fetch')));
    const corsRes = await executeApiRequest(makeBaseRequest());
    expect(corsRes.status).toBe(0);
    expect(corsRes.isCorsError).toBe(true);
    expect(corsRes.statusText).toBe('CORS / Network Error');

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('DNS timeout')));
    const timeoutRes = await executeApiRequest(makeBaseRequest());
    expect(timeoutRes.isCorsError).toBe(false);
    expect(timeoutRes.statusText).toBe('Error');
    expect(timeoutRes.error).toBe('DNS timeout');
  });
});
