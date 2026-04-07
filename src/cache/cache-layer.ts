import type { Store } from '@keyvhq/core';

export interface CacheConfig {
  store?: Store<unknown>;
  ttl: number;
  enabled: boolean;
  keyPrefix: string;
}

export class CacheLayer {
  protected readonly config: CacheConfig;

  constructor(config: CacheConfig) {
    this.config = config;
  }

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

  isEnabled(): boolean {
    return this.config.enabled && !!this.config.store;
  }
}