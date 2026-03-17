import type { ResolvedFactor } from './base-carbone.types.js';
import { env } from '../../shared/config/env.js';

interface CacheEntry {
  factor: ResolvedFactor;
  expiresAt: number;
}

/**
 * Simple in-memory TTL cache for resolved Base Carbone factors.
 * Avoids hammering the ADEME API (rate limit: ~10 req/s) for repeated lookups
 * of the same material/energy category during a session.
 *
 * Keys are canonical category identifiers (e.g. "concrete", "kWh").
 * TTL is configurable via BASE_CARBONE_CACHE_TTL_MS (default: 1 hour).
 */
class BaseCarboneCache {
  private readonly store = new Map<string, CacheEntry>();

  get(key: string): ResolvedFactor | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.factor;
  }

  set(key: string, factor: ResolvedFactor): void {
    this.store.set(key, {
      factor,
      expiresAt: Date.now() + env.baseCarboneCacheTtlMs,
    });
  }

  invalidate(key: string): void {
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }

  size(): number {
    return this.store.size;
  }
}

// Module-level singleton — shared across all requests within one process.
export const baseCarboneCache = new BaseCarboneCache();
