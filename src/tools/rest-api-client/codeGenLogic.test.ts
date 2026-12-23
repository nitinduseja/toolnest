import { describe, it, expect } from 'vitest';
import { generateCodeSnippet } from './codeGenLogic';
import { ApiRequest } from './types';

function makeRequest(overrides: Partial<ApiRequest> = {}): ApiRequest {
  return {
    id: 'req-1',
    method: 'GET',
    url: 'https://api.example.com/users',
    params: [],
    headers: [{ id: 'h-1', key: 'X-Custom', value: 'yes', enabled: true }],
    auth: { type: 'none' },
    bodyType: 'none',
    bodyContent: '',
    formParams: [],
    ...overrides,
  };
}

describe('codeGenLogic', () => {
  it('generates fetch snippets for bearer auth, JSON body, invalid JSON, and raw body', () => {
    const jsonPost = generateCodeSnippet(
      makeRequest({
        method: 'POST',
        auth: { type: 'bearer', bearerToken: ' secret-token ' },
        bodyType: 'json',
        bodyContent: '{"name":"Ada"}',
      }),
      'javascript-fetch'
    );
    expect(jsonPost).toContain('Bearer secret-token');
    expect(jsonPost).toContain('Content-Type');
    expect(jsonPost).toContain('name: "Ada"');

    const badJsonPost = generateCodeSnippet(
      makeRequest({
        method: 'POST',
        auth: { type: 'basic', basicUser: 'admin', basicPassword: 'pw' },
        bodyType: 'json',
        bodyContent: '{invalid',
      }),
      'javascript-fetch'
    );
    expect(badJsonPost).toContain(`Basic ${btoa('admin:pw')}`);
    expect(badJsonPost).toContain('{invalid');

    const rawPost = generateCodeSnippet(
      makeRequest({
        method: 'POST',
        auth: {
          type: 'apikey',
          apiKeyLocation: 'header',
          apiKeyName: 'X-API-Key',
          apiKeyValue: 'k123',
        },
        bodyType: 'raw',
        bodyContent: 'hello=world',
      }),
      'javascript-fetch'
    );
    expect(rawPost).toContain('X-API-Key');
    expect(rawPost).toContain('hello=world');
  });

  it('generates axios, python, go, curl, and fallback snippets', () => {
    const getReq = makeRequest();
    expect(generateCodeSnippet(getReq, 'javascript-axios')).toContain('axios.get');
    expect(generateCodeSnippet(getReq, 'go-http')).toContain('http.NewRequest("GET"');
    expect(generateCodeSnippet(getReq, 'curl')).toContain('curl');
    expect(generateCodeSnippet(getReq, 'php-curl')).toContain('fetch(');

    const postJson = makeRequest({
      method: 'POST',
      bodyType: 'json',
      bodyContent: '{"ok":true}',
    });
    expect(generateCodeSnippet(postJson, 'javascript-axios')).toContain('axios.post');
    expect(generateCodeSnippet(postJson, 'python-requests')).toContain('json=payload');
    expect(generateCodeSnippet(postJson, 'python-httpx')).toContain('requests.post');

    const postRaw = makeRequest({
      method: 'POST',
      bodyType: 'raw',
      bodyContent: 'plain-body',
    });
    expect(generateCodeSnippet(postRaw, 'python-requests')).toContain('data=data');
  });
});
