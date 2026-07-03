import { z } from 'zod';

export const ResumeBumperSchema = z.object({
  enabled: z.boolean(),
  checkInterval: z.number().int().positive(),
  bumpInterval: z.number().int().nonnegative(),
});

export const ActivityBoostSchema = z.object({
  enabled: z.boolean(),
  checkInterval: z.number().int().positive(),
});

export const AccountSchema = z.object({
  token: z.string().min(1),
  resumeBumper: ResumeBumperSchema,
  activityBoost: ActivityBoostSchema,
});

export const ConfigSchema = z.object({
  accounts: z.record(z.string(), AccountSchema),
});

export type ResumeBumper = z.infer<typeof ResumeBumperSchema>;
export type ActivityBoost = z.infer<typeof ActivityBoostSchema>;
export type Account = z.infer<typeof AccountSchema>;
export type Config = z.infer<typeof ConfigSchema>;
