import { z } from 'zod';

export const setSchema = z.object({
  key: z.string().min(1),
  value: z.any(),
  ttl: z.number().int().positive().optional()
});

export type SetBody = z.infer<typeof setSchema>;
