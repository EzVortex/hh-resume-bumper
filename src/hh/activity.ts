import type { Logger } from '../logger.js';
import type { HeadhunterClient } from './client.js';

interface CreateOpts {
  log: Logger;
}

export interface ActivityBooster {
  step(): Promise<void>;
}

export function createActivityBooster(
  client: HeadhunterClient,
  { log }: CreateOpts
): ActivityBooster {
  let lastVacancyId: number | undefined;

  const step = async (): Promise<void> => {
    const score = await client.getActivityScore();
    if (score === null) {
      log.warn('activity score unavailable, skipping');
      return;
    }
    if (score >= 100) return;

    log.info({ score }, 'activity score below 100');

    if (lastVacancyId === undefined) {
      const firstId = await client.getFirstVacancyId();
      if (firstId === null) {
        log.warn('no vacancy id found, skipping');
        return;
      }
      const parsed = Number(firstId);
      if (!Number.isFinite(parsed)) {
        log.warn({ firstId }, 'vacancy id is not numeric');
        return;
      }
      lastVacancyId = parsed;
    } else {
      lastVacancyId += 1;
    }

    await client.viewVacancy(String(lastVacancyId));
  };

  return { step };
}
