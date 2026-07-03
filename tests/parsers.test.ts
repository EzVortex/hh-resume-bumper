import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  parseResumeStates,
  parseActivityScore,
  parseFirstVacancyId,
} from '../src/hh/parsers.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixture = (name: string): string =>
  readFileSync(path.resolve(__dirname, 'fixtures', name), 'utf-8');

describe('parseResumeStates', () => {
  it('extracts hashes and canBump flags', () => {
    expect(parseResumeStates(fixture('resumes.html'))).toEqual([
      { hash: 'AAAA111', canBump: true },
      { hash: 'BBBB222', canBump: false },
      { hash: 'CCCC333', canBump: true },
    ]);
  });

  it('returns an empty array for empty html', () => {
    expect(parseResumeStates('')).toEqual([]);
  });
});

describe('parseActivityScore', () => {
  it('parses the percentage into a number', () => {
    expect(parseActivityScore(fixture('main.html'))).toBe(87);
  });

  it('returns null when the score is absent', () => {
    expect(parseActivityScore('<html lang="ru"></html>')).toBeNull();
  });
});

describe('parseFirstVacancyId', () => {
  it('extracts the id from the vacancy href', () => {
    expect(parseFirstVacancyId(fixture('main.html'))).toBe('12345678');
  });

  it('returns null when no vacancy is present', () => {
    expect(parseFirstVacancyId('<html lang="ru"></html>')).toBeNull();
  });
});
