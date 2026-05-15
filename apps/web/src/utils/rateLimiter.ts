/**
 * Simple client-side rate limiter.
 * Prevents rapid-fire API calls (e.g., button spam).
 */
export class RateLimiter {
  private timestamps: Map<string, number> = new Map();

  /**
   * Check if an action is allowed based on the cooldown.
   * @param key - Unique identifier for the action
   * @param cooldownMs - Minimum time between actions in milliseconds
   * @returns true if the action is allowed, false if rate-limited
   */
  isAllowed(key: string, cooldownMs: number = 1000): boolean {
    const now = Date.now();
    const last = this.timestamps.get(key) || 0;
    if (now - last < cooldownMs) return false;
    this.timestamps.set(key, now);
    return true;
  }

  /**
   * Reset the rate limiter for a specific key.
   */
  reset(key: string): void {
    this.timestamps.delete(key);
  }
}

/** Global rate limiter instance */
export const rateLimiter = new RateLimiter();
