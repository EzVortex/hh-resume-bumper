import { describe, it, expect } from 'vitest';
import { deepMerge } from '../src/config/index.js';

describe('deepMerge', () => {
  it('overrides scalars and recurses into objects', () => {
    expect(deepMerge({ a: 1, b: { c: 2, d: 3 } }, { b: { d: 9 } })).toEqual({
      a: 1,
      b: { c: 2, d: 9 },
    });
  });

  it('replaces arrays outright', () => {
    expect(deepMerge({ a: [1, 2] }, { a: [3] })).toEqual({ a: [3] });
  });
});
