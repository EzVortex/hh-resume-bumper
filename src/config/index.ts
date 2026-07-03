import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ConfigSchema, type Config } from './schema.js';

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export function deepMerge(
  base: Record<string, unknown>,
  override: Record<string, unknown>
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(override)) {
    if (isPlainObject(value) && isPlainObject(out[key])) {
      out[key] = deepMerge(out[key] as Record<string, unknown>, value);
    } else {
      out[key] = value;
    }
  }
  return out;
}

function readJson(file: string): unknown {
  return JSON.parse(readFileSync(file, 'utf-8'));
}

export function loadConfig(): Config {
  const defaultPath = path.resolve(process.cwd(), 'config/default.json');
  const localPath = path.resolve(process.cwd(), 'config/local.json');

  let base = readJson(defaultPath) as Record<string, unknown>;

  try {
    const local = readJson(localPath) as Record<string, unknown>;
    base = deepMerge(base, local);
  } catch {
  }

  const parsed = ConfigSchema.safeParse(base);
  if (!parsed.success) {
    console.error('Invalid config:');
    for (const issue of parsed.error.issues) {
      console.error(`  ${issue.path.join('.') || '(root)'}: ${issue.message}`);
    }
    process.exit(1);
  }
  return parsed.data;
}
