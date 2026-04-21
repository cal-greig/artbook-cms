// src/lib/rateLimit.ts
// Lightweight in-memory rate limiter for API routes.
// No extra dependencies — uses a Map with sliding window counts.
//
// Limitations:
//   - Resets on server restart (fine for a single-process Next.js app)
//   - Not shared across multiple instances (fine for self-hosted single-server)
// For multi-instance deployments, replace the store with Redis.

interface Window {
  count: number;
  resetAt: number; // unix ms
}

const store = new Map<string, Window>();

// Clean up expired entries periodically so the map doesn't grow forever
setInterval(() => {
  const now = Date.now();
  for (const [key, window] of store.entries()) {
    if (window.resetAt < now) store.delete(key);
  }
}, 60_000);

export interface RateLimitOptions {
  /** Number of requests allowed per window */
  limit: number;
  /** Window size in milliseconds */
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

/**
 * Check whether a given key (e.g. IP address) is within the rate limit.
 * Call this at the top of an API route handler.
 *
 * @example
 * const result = rateLimit(req.socket.remoteAddress ?? 'unknown', {
 *   limit: 5,
 *   windowMs: 60_000,
 * });
 * if (!result.allowed) {
 *   return res.status(429).json({ error: 'Too many requests. Please wait.' });
 * }
 */
export function rateLimit(
  key: string,
  { limit, windowMs }: RateLimitOptions
): RateLimitResult {
  const now = Date.now();
  const existing = store.get(key);

  if (!existing || existing.resetAt < now) {
    // New window
    const resetAt = now + windowMs;
    store.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: limit - 1, resetAt };
  }

  existing.count += 1;

  if (existing.count > limit) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }

  return {
    allowed: true,
    remaining: limit - existing.count,
    resetAt: existing.resetAt,
  };
}
