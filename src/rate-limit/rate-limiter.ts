export interface RateLimitConfig {
  requestsPerMinute: number;
  burstSize: number;
}

interface TokenBucket {
  tokens: number;
  lastRefill: number;
  capacity: number;
  refillRate: number;
}

export class RateLimiter {
  protected readonly bucket: TokenBucket;

  constructor(config: RateLimitConfig) {
    this.bucket = {
      tokens: config.burstSize,
      lastRefill: Date.now(),
      capacity: config.burstSize,
      refillRate: config.requestsPerMinute / 60,
    };
  }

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

  getRemainingTokens(): number {
    this.refillTokens();
    return this.bucket.tokens;
  }

  getTimeUntilNextToken(): number {
    if (this.bucket.tokens >= 1) {
      return 0;
    }
    return this.timeUntilNextToken();
  }
}