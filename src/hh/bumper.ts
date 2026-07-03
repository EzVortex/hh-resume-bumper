import type { Logger } from '../logger.js';
import { sleep } from '../util.js';
import type { HeadhunterClient } from './client.js';

interface CheckAndBumpOpts {
  bumpIntervalMs: number;
  log: Logger;
}

export async function checkAndBump(
  client: HeadhunterClient,
  { bumpIntervalMs, log }: CheckAndBumpOpts
): Promise<void> {
  const states = await client.getResumeStates();
  const ready = states.filter((s) => s.canBump);

  for (const { hash } of ready) {
    await client.touchResume(hash);
    log.info({ hash }, 'bumped resume');
    if (bumpIntervalMs > 0) {
      await sleep(bumpIntervalMs);
    }
  }
}
