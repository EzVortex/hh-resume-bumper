import { loadConfig } from './config/index.js';
import { logger } from './logger.js';
import { runAccount } from './scheduler.js';

async function main(): Promise<void> {
  const config = loadConfig();
  await Promise.all(
    Object.entries(config.accounts).map(([name, acc]) => runAccount(name, acc, logger))
  );
}

main().catch((e) => {
  logger.error({ err: String(e) }, 'fatal');
  process.exit(1);
});
