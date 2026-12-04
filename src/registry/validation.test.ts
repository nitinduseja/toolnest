import { describe, it, expect } from 'vitest';
import { validateRegistry } from './validation';
import { ALL_TOOLS } from './tool-registry';

describe('validateRegistry', () => {
  it('passes validation for the canonical production registry', () => {
    const res = validateRegistry(ALL_TOOLS);
    expect(res.valid).toBe(true);
    expect(res.errors).toEqual([]);
  });

  it('flags duplicate ids, duplicate slugs, invalid categories, and missing metadata', () => {
    const sample = { ...ALL_TOOLS[0] };
    const invalid = [
      sample,
      { ...sample },
      { ...sample, id: 'bad-cat', slug: 'bad-cat', category: 'unknown-category' as never },
      { ...sample, id: 'empty-meta', slug: 'empty-meta', name: '' },
    ];

    const res = validateRegistry(invalid);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('Duplicate tool id'))).toBe(true);
    expect(res.errors.some((e) => e.includes('Duplicate tool slug'))).toBe(true);
    expect(res.errors.some((e) => e.includes('invalid category'))).toBe(true);
    expect(res.errors.some((e) => e.includes('missing required metadata'))).toBe(true);
  });
});
