import { describe, it, expect } from 'vitest';
import { ConfigSchema } from '../src/config/schema.js';

describe('ConfigSchema', () => {
  const validAccount = {
    token: 'tok',
    resumeBumper: { enabled: true, checkInterval: 20000, bumpInterval: 3000 },
    activityBoost: { enabled: true, checkInterval: 10000 },
  };

  it('accepts a valid config', () => {
    const result = ConfigSchema.safeParse({ accounts: { default: validAccount } });
    expect(result.success).toBe(true);
  });

  it('rejects an empty token', () => {
    const result = ConfigSchema.safeParse({
      accounts: { default: { ...validAccount, token: '' } },
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(
        result.error.issues.some((i) => i.path.join('.').includes('token'))
      ).toBe(true);
    }
  });

  it('rejects a non-positive checkInterval', () => {
    const result = ConfigSchema.safeParse({
      accounts: {
        default: {
          ...validAccount,
          resumeBumper: { enabled: true, checkInterval: -5, bumpInterval: 3000 },
        },
      },
    });
    expect(result.success).toBe(false);
  });
});
