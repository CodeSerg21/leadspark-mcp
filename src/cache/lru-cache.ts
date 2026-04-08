import { LRUCache } from 'lru-cache';

const cache = new LRUCache<string, object>({
  max: 500,
  ttl: 1000 * 60 * 60 * 24, // 24 hours
});

export function getCached<T>(key: string): T | undefined {
  return cache.get(key) as T | undefined;
}

export function setCached(key: string, value: object): void {
  cache.set(key, value);
}

export function getCacheKey(tool: string, input: string): string {
  return `${tool}:${input.toLowerCase()}`;
}
