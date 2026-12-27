import { describe, it, expect } from 'vitest';
import {
  parsePostmanCollection,
  parseOpenApiSpec,
  autoImportContent,
} from './collectionImportLogic';

describe('collectionImportLogic', () => {
  it('parses nested Postman folders, object URLs, body modes, and fallbacks', () => {
    const nested = parsePostmanCollection(
      JSON.stringify({
        item: [
          {
            name: 'Users Folder',
            item: [
              { name: 'Skip empty' },
              { name: 'Missing url', request: { method: 'GET', url: {} } },
              {
                request: {
                  url: { raw: 'https://api.example.com/u' },
                  body: { raw: '{"a":1}' },
                },
              },
              {
                name: 'Raw post',
                request: {
                  method: 'POST',
                  url: 'https://api.example.com/raw',
                  body: { raw: 'hello' },
                },
              },
            ],
          },
          { item: [{ name: 'Deep', request: { url: 'https://api.example.com/d' } }] },
        ],
      })
    );
    expect(nested).toHaveLength(3);
    expect(nested[0].collectionName).toBe('Users Folder');
    expect(nested[0].bodyType).toBe('json');
    expect(nested[1].bodyType).toBe('raw');
    expect(nested[2].collectionName).toBe('Postman Collection');
  });

  it('parses OpenAPI defaults and ignores non-HTTP keys', () => {
    const defaultOas = parseOpenApiSpec(
      JSON.stringify({ paths: { '/ping': { get: {}, ignore: {} } } })
    );
    expect(defaultOas).toHaveLength(1);
    expect(defaultOas[0].collectionName).toBe('OpenAPI Specification');
    expect(defaultOas[0].url).toBe('https://api.example.com/ping');
  });

  it('auto-imports cURL, Postman JSON, OpenAPI JSON, malformed JSON, and plain URLs', () => {
    expect(autoImportContent('curl https://example.com').single?.url).toBe('https://example.com');
    expect(
      autoImportContent(
        JSON.stringify({
          info: { schema: 'https://schema.getpostman.com/v2' },
          item: [{ name: 'A', request: { url: 'https://example.com/a' } }],
        })
      ).collection
    ).toHaveLength(1);
    expect(
      autoImportContent(JSON.stringify({ openapi: '3.0.0', paths: { '/x': { get: {} } } }))
        .collection
    ).toHaveLength(1);
    expect(autoImportContent('{bad json').single).toBeDefined();
    expect(autoImportContent('https://example.com/direct').single?.url).toBe(
      'https://example.com/direct'
    );
  });
});
