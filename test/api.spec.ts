import { strict as assert } from 'assert';
import request from 'supertest';
import { createServer } from '../src/server/http';

describe('API', () => {
  const app = createServer();

  it('POST/GET round trip', async () => {
    await request(app).post('/cache').send({ key: 'k', value: { a: 1 } }).expect(201);
    const res = await request(app).get('/cache/k').expect(200);
    assert.deepEqual(res.body, { value: { a: 1 } });
  });

  it('404 on missing', async () => {
    await request(app).get('/cache/missing').expect(404);
  });
});
