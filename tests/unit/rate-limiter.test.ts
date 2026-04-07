import { describe, test, expect, beforeEach } from 'bun:test';
import { RateLimiter } from '../../src/rate-limit/rate-limiter.js';

describe('RateLimiter', () => {
  let rateLimiter: RateLimiter;

  beforeEach(() => {
    rateLimiter = new RateLimiter({
      requestsPerMinute: 60,
      burstSize: 5,
    });
  });

  test('should allow requests within burst limit', async () => {
    const start = Date.now();

    await rateLimiter.waitForToken();
    await rateLimiter.waitForToken();
    await rateLimiter.waitForToken();

    const elapsed = Date.now() - start;
    expect(elapsed).toBeLessThan(100);
  });

  test('should enforce rate limit after burst is exhausted', async () => {
    for (let i = 0; i < 5; i++) {
      await rateLimiter.waitForToken();
    }

    const start = Date.now();
    await rateLimiter.waitForToken();
    const elapsed = Date.now() - start;

    expect(elapsed).toBeGreaterThan(50);
  });

  test('should return correct remaining tokens', () => {
    expect(rateLimiter.getRemainingTokens()).toBe(5);

    rateLimiter.waitForToken();
    expect(rateLimiter.getRemainingTokens()).toBeLessThan(5);
  });

  test('should return time until next token when exhausted', async () => {
    for (let i = 0; i < 5; i++) {
      await rateLimiter.waitForToken();
    }

    const timeUntilNext = rateLimiter.getTimeUntilNextToken();
    expect(timeUntilNext).toBeGreaterThan(0);
  });

  test('should refill tokens over time', async () => {
    for (let i = 0; i < 5; i++) {
      await rateLimiter.waitForToken();
    }

    expect(rateLimiter.getRemainingTokens()).toBeLessThan(1);

    await new Promise(resolve => setTimeout(resolve, 100));

    expect(rateLimiter.getRemainingTokens()).toBeGreaterThan(0);
  });
});
