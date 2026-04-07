import type { Store } from '@keyvhq/core';

/**
 * Runtime configuration for the cache adapter layer.
 */
export interface CacheConfig {
  /** Keyv-compatible backing store. */
  store?: Store<unknown>;
  /** Time to live in seconds for cached entries. */
  ttl: number;
  /** Enables or disables cache reads and writes. */
  enabled: boolean;
  /** Prefix prepended to every generated cache key. */
  keyPrefix: string;
}

/**
 * Thin wrapper around a Keyv-compatible store.
 *
 * @remarks
 * Cache failures are treated as non-fatal and are swallowed with warnings so
 * the client can continue to serve live responses.
 */
export class CacheLayer {
  protected readonly config: CacheConfig;

  /**
   * @param config - Cache behavior and store configuration.
   */
  constructor(config: CacheConfig) {
    this.config = config;
  }

  /**
   * Reads a value from the cache.
   *
   * @param key - Logical cache key without the configured prefix.
   * @returns The cached value, or `undefined` if the cache is disabled, empty, or fails.
   */
  async get<T>(key: string): Promise<T | undefined> {
    if (!this.config.enabled || !this.config.store) {
      return undefined;
    }

    try {
      const fullKey = this.getFullKey(key);
      const result = await this.config.store.get(fullKey);
      return result as T | undefined;
    } catch (error) {
      console.warn('Cache get error:', error);
      return undefined;
    }
  }

  /**
   * Stores a value in the cache.
   *
   * @param key - Logical cache key without the configured prefix.
   * @param value - Value to cache.
   * @returns A promise that resolves when the write attempt completes.
   */
  async set<T>(key: string, value: T): Promise<void> {
    if (!this.config.enabled || !this.config.store) {
      return;
    }

    try {
      const fullKey = this.getFullKey(key);
      await this.config.store.set(fullKey, value, this.config.ttl * 1000);
    } catch (error) {
      console.warn('Cache set error:', error);
    }
  }

  /**
   * Deletes a single cache entry.
   *
   * @param key - Logical cache key without the configured prefix.
   * @returns A promise that resolves when the delete attempt completes.
   */
  async delete(key: string): Promise<void> {
    if (!this.config.enabled || !this.config.store) {
      return;
    }

    try {
      const fullKey = this.getFullKey(key);
      await this.config.store.delete(fullKey);
    } catch (error) {
      console.warn('Cache delete error:', error);
    }
  }

  /**
   * Clears the backing store when the adapter supports it.
   *
   * @returns A promise that resolves when the clear attempt completes.
   */
  async clear(): Promise<void> {
    if (!this.config.enabled || !this.config.store) {
      return;
    }

    try {
      if ('clear' in this.config.store && typeof this.config.store.clear === 'function') {
        await this.config.store.clear();
      }
    } catch (error) {
      console.warn('Cache clear error:', error);
    }
  }

  protected getFullKey(key: string): string {
    return `${this.config.keyPrefix}${key}`;
  }

  /**
   * Reports whether cache reads and writes are currently active.
   *
   * @returns `true` when caching is enabled and a store is configured.
   */
  isEnabled(): boolean {
    return this.config.enabled && !!this.config.store;
  }
}
