import { describe, it, expect, vi } from 'vitest';
import pino from 'pino';
import { createActivityBooster } from '../src/hh/activity.js';
import type { HeadhunterClient } from '../src/hh/client.js';

const log = pino({ level: 'silent' });

const makeClient = (overrides: Partial<HeadhunterClient>) => {
  const viewVacancy = vi.fn(async (_id: string) => {});
  const client: HeadhunterClient = {
    getActivityScore: async () => 80,
    getFirstVacancyId: async () => '500',
    viewVacancy,
    getResumeStates: async () => [],
    touchResume: async () => {},
    ...overrides,
  };
  return { client, viewVacancy };
};

describe('activityBooster', () => {
  it('does nothing when score >= 100', async () => {
    const { client, viewVacancy } = makeClient({ getActivityScore: async () => 100 });
    await createActivityBooster(client, { log }).step();
    expect(viewVacancy).not.toHaveBeenCalled();
  });

  it('seeds from firstVacancyId then increments', async () => {
    const { client, viewVacancy } = makeClient({});
    const booster = createActivityBooster(client, { log });
    await booster.step();
    await booster.step();
    expect(viewVacancy.mock.calls[0][0]).toBe('500');
    expect(viewVacancy.mock.calls[1][0]).toBe('501');
  });

  it('skips when score is null', async () => {
    const { client, viewVacancy } = makeClient({ getActivityScore: async () => null });
    await createActivityBooster(client, { log }).step();
    expect(viewVacancy).not.toHaveBeenCalled();
  });
});
