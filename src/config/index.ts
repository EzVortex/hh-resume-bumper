import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ConfigSchema, type Config } from './schema.js';

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

export function loadConfig(): Config {
  const localPath = path.resolve(process.cwd(), 'config/local.json');

  let text: string;
  try {
    text = readFileSync(localPath, 'utf-8');
  } catch {
    fail(
      `Config not found: ${localPath}\n` +
        'Copy config/default.json to config/local.json and fill in your token.'
    );
  }

  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    fail(`Config is not valid JSON: ${localPath}`);
  }

  const parsed = ConfigSchema.safeParse(raw);
  if (!parsed.success) {
    console.error('Invalid config:');
    for (const issue of parsed.error.issues) {
      console.error(`  ${issue.path.join('.') || '(root)'}: ${issue.message}`);
    }
    process.exit(1);
  }
  return parsed.data;
}
