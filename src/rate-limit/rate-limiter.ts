/**
 * Settings for the in-memory token bucket.
 */
export interface RateLimitConfig {
  /** Sustained request allowance per minute. */
  requestsPerMinute: number;
  /** Maximum burst size that can be consumed immediately. */
  burstSize: number;
}

interface TokenBucket {
  tokens: number;
  lastRefill: number;
  capacity: number;
  refillRate: number;
}

/**
 * In-memory token-bucket rate limiter.
 *
 * @remarks
 * This limiter is process-local and is intended to smooth outbound requests to
 * Reddit's unauthenticated endpoints.
 */
export class RateLimiter {
  protected readonly bucket: TokenBucket;

  /**
   * @param config - Token-bucket configuration.
   */
  constructor(config: RateLimitConfig) {
    this.bucket = {
      tokens: config.burstSize,
      lastRefill: Date.now(),
      capacity: config.burstSize,
      refillRate: config.requestsPerMinute / 60,
    };
  }

  /**
   * Waits until a request token is available.
   *
   * @returns A promise that resolves once a token has been consumed.
   */
  async waitForToken(): Promise<void> {
    this.refillTokens();

    if (this.bucket.tokens >= 1) {
      this.bucket.tokens -= 1;
      return;
    }

    const timeToWait = this.timeUntilNextToken();
    await this.sleep(timeToWait);
    return this.waitForToken();
  }

  protected refillTokens(): void {
    const now = Date.now();
    const timePassed = (now - this.bucket.lastRefill) / 1000;
    const tokensToAdd = timePassed * this.bucket.refillRate;

    this.bucket.tokens = Math.min(
      this.bucket.capacity,
      this.bucket.tokens + tokensToAdd
    );
    this.bucket.lastRefill = now;
  }

  protected timeUntilNextToken(): number {
    const tokensNeeded = 1 - this.bucket.tokens;
    return (tokensNeeded / this.bucket.refillRate) * 1000;
  }

  protected sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Returns the currently available token count.
   *
   * @returns Remaining tokens, including fractional refill progress.
   */
  getRemainingTokens(): number {
    this.refillTokens();
    return this.bucket.tokens;
  }

  /**
   * Estimates how long until the next token becomes available.
   *
   * @returns Milliseconds until the next token can be spent.
   */
  getTimeUntilNextToken(): number {
    if (this.bucket.tokens >= 1) {
      return 0;
    }
    return this.timeUntilNextToken();
  }
}
