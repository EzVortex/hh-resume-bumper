import { describe, it, expect } from 'vitest';
import { buildHeaders } from '../src/hh/headers.js';

describe('buildHeaders', () => {
  it('throws when token is empty', () => {
    expect(() => buildHeaders('')).toThrow('HH token is required');
  });

  it('sets the hhtoken cookie and no xsrf by default', () => {
    const h = buildHeaders('tok');
    expect(h.Cookie).toBe('hhtoken=tok;');
    expect(h['x-xsrftoken']).toBeUndefined();
  });

  it('adds xsrf cookie and header when provided', () => {
    const h = buildHeaders('tok', 'xsrf123');
    expect(h.Cookie).toContain('_xsrf=xsrf123;');
    expect(h['x-xsrftoken']).toBe('xsrf123');
  });
});
