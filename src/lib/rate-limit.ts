/**
 * MetAI In-Memory Rate Limiter for API Routes
 * Token bucket / Sliding window algorithm for Next.js Edge and Node.js runtimes
 */

interface RateLimitRecord {
  tokens: number;
  lastRefill: number;
}

interface RateLimitConfig {
  intervalMs: number; // e.g. 60000 (1 minute)
  maxRequests: number; // e.g. 30 requests
}

const memoryStore = new Map<string, RateLimitRecord>();

/**
 * Checks if a specific key (e.g. IP or User ID) is allowed to proceed
 */
export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig = { intervalMs: 60 * 1000, maxRequests: 30 }
): { allowed: boolean; remaining: number; resetTime: number } {
  const now = Date.now();
  const record = memoryStore.get(identifier);

  if (!record) {
    memoryStore.set(identifier, {
      tokens: config.maxRequests - 1,
      lastRefill: now
    });
    return {
      allowed: true,
      remaining: config.maxRequests - 1,
      resetTime: now + config.intervalMs
    };
  }

  // Refill tokens based on elapsed time
  const timePassed = now - record.lastRefill;
  if (timePassed > config.intervalMs) {
    record.tokens = config.maxRequests - 1;
    record.lastRefill = now;
    return {
      allowed: true,
      remaining: record.tokens,
      resetTime: now + config.intervalMs
    };
  }

  if (record.tokens > 0) {
    record.tokens -= 1;
    return {
      allowed: true,
      remaining: record.tokens,
      resetTime: record.lastRefill + config.intervalMs
    };
  }

  return {
    allowed: false,
    remaining: 0,
    resetTime: record.lastRefill + config.intervalMs
  };
}
