import express from 'express';
import cors from 'cors';
import { Cache } from '../cache/cache';
import { setSchema } from './schema';

export function createServer() {
  const app = express();
  const cache = new Cache<string, unknown>({
    maxSize: Number(process.env.CACHE_MAX ?? 1000),
    defaultTTLms: process.env.DEFAULT_TTL ? Number(process.env.DEFAULT_TTL) : undefined,
    eviction: (process.env.EVICTION as any) ?? 'LRU',
    sweepIntervalMs: Number(process.env.SWEEP_MS ?? 0)
  });

  app.use(express.json({ limit: '1mb' }));
  app.use(cors());

  app.post('/cache', (req, res) => {
    const parse = setSchema.safeParse(req.body);
    if (!parse.success) return res.status(400).json({ error: 'Bad Request', details: parse.error.flatten() });
    const { key, value, ttl } = parse.data;
    cache.set(key, value, ttl);
    res.status(201).json({ result: 'OK' });
  });

  app.get('/cache/:key', (req, res) => {
    const k = req.params.key;
    const v = cache.get(k);
    if (v === undefined) return res.status(404).json({ error: 'Not Found' });
    res.json({ key: k, value: v });
  });

  app.delete('/cache/:key', (req, res) => {
    const existed = cache.delete(req.params.key);
    res.status(existed ? 204 : 404).send();
  });

  app.get('/cache', (_req, res) => res.json({ keys: cache.keys() }));

  app.get('/stats', (_req, res) => res.json(cache.stats()));

  app.get('/health', (_req, res) => res.json({ status: 'ok' }));

  // Basic timeout guard
  app.use((req, res, next) => {
    req.setTimeout(5000);
    next();
  });

  return app;
}