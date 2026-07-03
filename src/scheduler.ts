import type { Logger } from './logger.js';
import { checkAndBump } from './hh/bumper.js';
import { createActivityBooster } from './hh/activity.js';
import { createHeadhunterClient } from './hh/client.js';
import type { Account } from './config/schema.js';

export function runAccount(name: string, acc: Account, rootLog: Logger): void {
  const log = rootLog.child({ account: name });
  const client = createHeadhunterClient({ token: acc.token, log });

  if (acc.resumeBumper.enabled) {
    client
      .getResumeStates()
      .then((states) => log.info({ count: states.length }, 'got resumes'))
      .catch((e) => log.error({ err: String(e) }, 'initial resume fetch failed'));

    setInterval(async () => {
      try {
        await checkAndBump(client, {
          bumpIntervalMs: acc.resumeBumper.bumpInterval,
          log,
        });
      } catch (e) {
        log.error({ err: String(e) }, 'bumping error');
      }
    }, acc.resumeBumper.checkInterval);
  }

  if (acc.activityBoost.enabled) {
    const booster = createActivityBooster(client, { log });
    setInterval(async () => {
      try {
        await booster.step();
      } catch (e) {
        log.error({ err: String(e) }, 'activity boost error');
      }
    }, acc.activityBoost.checkInterval);
  }
}
