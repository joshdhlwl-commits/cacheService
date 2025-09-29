import { strict as assert } from 'assert';
import { Cache } from '../src/cache/Cache';

describe('Cache core', () => {
  it('sets and gets', () => {
    const c = new Cache<string, number>({ maxSize: 2 });
    c.set('a', 1);
    assert.equal(c.get('a'), 1);
  });

  it('evicts LRU on overflow', () => {
    const c = new Cache<string, number>({ maxSize: 2 });
    c.set('a', 1); c.set('b', 2);
    c.get('a'); // touch a -> makes b LRU
    c.set('c', 3); // evict b
    assert.equal(c.get('b'), undefined);
    assert.equal(c.get('a'), 1);
    assert.equal(c.get('c'), 3);
  });

  it('respects TTL', async () => {
    const c = new Cache<string, number>();
    c.set('x', 42, 10);
    await new Promise(r => setTimeout(r, 15));
    assert.equal(c.get('x'), undefined);
  });
});
