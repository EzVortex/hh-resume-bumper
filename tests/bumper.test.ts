import { describe, it, expect, vi } from 'vitest';
import pino from 'pino';
import { checkAndBump } from '../src/hh/bumper.js';
import type { HeadhunterClient } from '../src/hh/client.js';

const makeClient = (states: { hash: string; canBump: boolean }[]) => {
  const touchResume = vi.fn(async (_hash: string) => {});
  const client: HeadhunterClient = {
    getResumeStates: async () => states,
    touchResume,
    getActivityScore: async () => null,
    getFirstVacancyId: async () => null,
    viewVacancy: async () => {},
  };
  return { client, touchResume };
};

describe('checkAndBump', () => {
  it('touches only the resumes with canBump, in order', async () => {
    const { client, touchResume } = makeClient([
      { hash: 'A', canBump: true },
      { hash: 'B', canBump: false },
      { hash: 'C', canBump: true },
    ]);
    await checkAndBump(client, { bumpIntervalMs: 0, log: pino({ level: 'silent' }) });
    expect(touchResume).toHaveBeenCalledTimes(2);
    expect(touchResume.mock.calls[0][0]).toBe('A');
    expect(touchResume.mock.calls[1][0]).toBe('C');
  });
});
