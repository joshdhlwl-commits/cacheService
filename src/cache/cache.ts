export type EvictionPolicy = 'LRU' | 'CLOCK';

export interface CacheOptions {
  maxSize?: number;
  defaultTTLms?: number;
  eviction?: EvictionPolicy;
  sweepIntervalMs?: number;
}

type NodeRef<K> = {
  key: K;
  prev?: NodeRef<K>;
  next?: NodeRef<K>;
};

type Entry<V, K> = {
  value: V;
  expiresAt?: number;
  // LRU
  node?: NodeRef<K>;
  // CLOCK
  ref?: boolean;
};

export class Cache<K, V> {
  private map = new Map<K, Entry<V, K>>();
  private head?: NodeRef<K>;
  private tail?: NodeRef<K>;
  private size = 0;

  constructor(private opts: CacheOptions = {}) {
    this.opts.maxSize ??= 1000;
    this.opts.eviction ??= 'LRU';
    if (this.opts.sweepIntervalMs && this.opts.sweepIntervalMs > 0) {
      setInterval(() => this.sweep(), this.opts.sweepIntervalMs).unref?.();
    }
  }

  private now() { return Date.now(); }

  private expired(e: Entry<V, K>) {
    return e.expiresAt !== undefined && e.expiresAt <= this.now();
  }

  get(key: K): V | undefined {
    const e = this.map.get(key);
    if (!e) return undefined;
    if (this.expired(e)) { this.delete(key); return undefined; }
    if (this.opts.eviction === 'LRU') this.touchLRU(e, key);
    else e.ref = true;
    return e.value;
  }

  set(key: K, value: V, ttl?: number) {
    let e = this.map.get(key);
    const expiresAt = (ttl ?? this.opts.defaultTTLms) ? this.now() + (ttl ?? this.opts.defaultTTLms!) : undefined;

    if (e) {
      e.value = value;
      e.expiresAt = expiresAt;
      if (this.opts.eviction === 'LRU') this.touchLRU(e, key);
      else e.ref = true;
      return;
    }

    e = { value, expiresAt };
    if (this.opts.eviction === 'LRU') e.node = this.appendNode(key);
    else e.ref = true;

    this.map.set(key, e);
    this.size++;
    if (this.size > (this.opts.maxSize!)) this.evict(1);
  }

  delete(key: K): boolean {
    const e = this.map.get(key);
    if (!e) return false;
    if (this.opts.eviction === 'LRU' && e.node) this.removeNode(e.node);
    this.map.delete(key);
    this.size--;
    return true;
  }

  clear() {
    this.map.clear();
    this.head = this.tail = undefined;
    this.size = 0;
  }

  keys(): K[] {
    return Array.from(this.map.keys());
  }

  stats() {
    return { size: this.size, maxSize: this.opts.maxSize, policy: this.opts.eviction };
  }

  private sweep() {
    for (const [k, e] of this.map) {
      if (this.expired(e)) this.delete(k);
    }
  }

  private evict(n: number) {
    if (this.opts.eviction === 'LRU') {
      for (let i = 0; i < n && this.head; i++) {
        this.delete(this.head.key);
      }
    } else {
      // CLOCK: second-chance
      // Iterate keys until evicted count reached
      for (const [k, e] of this.map) {
        if (e.ref) { e.ref = false; continue; }
        this.delete(k);
        if (--n === 0) break;
      }
    }
  }

  // LRU helpers
  private appendNode(key: K): NodeRef<K> {
    const node: NodeRef<K> = { key, prev: this.tail };
    if (this.tail) this.tail.next = node; else this.head = node;
    this.tail = node;
    return node;
  }
  private removeNode(node: NodeRef<K>) {
    if (node.prev) node.prev.next = node.next; else this.head = node.next;
    if (node.next) node.next.prev = node.prev; else this.tail = node.prev;
    node.prev = node.next = undefined;
  }
  private moveToTail(node: NodeRef<K>) {
    if (this.tail === node) return;
    this.removeNode(node);
    node.prev = this.tail;
    if (this.tail) this.tail.next = node;
    this.tail = node;
    if (!this.head) this.head = node;
  }
  private touchLRU(e: Entry<V, K>, key: K) {
    if (!e.node) e.node = this.appendNode(key);
    else this.moveToTail(e.node);
  }
}
