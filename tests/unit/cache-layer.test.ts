import { describe, test, expect, beforeEach } from 'bun:test';
import Keyv from 'keyv';
import { CacheLayer } from '../../src/cache/cache-layer.js';

describe('CacheLayer', () => {
  let cacheLayer: CacheLayer;
  let store: Keyv;

  beforeEach(() => {
    store = new Keyv();
    cacheLayer = new CacheLayer({
      store,
      ttl: 300,
      enabled: true,
      keyPrefix: 'test:',
    });
  });

  test('should cache and retrieve values', async () => {
    const key = 'testKey';
    const value = { data: 'test data' };

    await cacheLayer.set(key, value);
    const retrieved = await cacheLayer.get(key);

    expect(retrieved).toEqual(value);
  });

  test('should return undefined for non-existent keys', async () => {
    const retrieved = await cacheLayer.get('nonExistent');
    expect(retrieved).toBeUndefined();
  });

  test('should delete cached values', async () => {
    const key = 'testKey';
    const value = { data: 'test data' };

    await cacheLayer.set(key, value);
    expect(await cacheLayer.get(key)).toEqual(value);

    await cacheLayer.delete(key);
    expect(await cacheLayer.get(key)).toBeUndefined();
  });

  test('should use key prefix', async () => {
    const key = 'testKey';
    const value = { data: 'test data' };

    await cacheLayer.set(key, value);

    const directValue = await store.get('test:testKey');
    expect(directValue).toEqual(value);
  });

  test('should handle disabled cache', async () => {
    const disabledCache = new CacheLayer({
      store,
      ttl: 300,
      enabled: false,
      keyPrefix: 'test:',
    });

    await disabledCache.set('key', 'value');
    const retrieved = await disabledCache.get('key');

    expect(retrieved).toBeUndefined();
    expect(disabledCache.isEnabled()).toBe(false);
  });

  test('should handle cache without store', async () => {
    const noStoreCache = new CacheLayer({
      ttl: 300,
      enabled: true,
      keyPrefix: 'test:',
    });

    await noStoreCache.set('key', 'value');
    const retrieved = await noStoreCache.get('key');

    expect(retrieved).toBeUndefined();
    expect(noStoreCache.isEnabled()).toBe(false);
  });

  test('should clear cache', async () => {
    await cacheLayer.set('key1', 'value1');
    await cacheLayer.set('key2', 'value2');

    await cacheLayer.clear();

    expect(await cacheLayer.get('key1')).toBeUndefined();
    expect(await cacheLayer.get('key2')).toBeUndefined();
  });
});
