import type { MaterialType, EnergyUnit } from '@carbonsite/types';
import { searchLines } from './base-carbone.client.js';
import { selectBestCandidate } from './base-carbone.mapper.js';
import { baseCarboneCache } from './base-carbone.cache.js';
import {
  MATERIAL_CATEGORY_DEFINITIONS,
  ENERGY_CATEGORY_DEFINITIONS,
} from './base-carbone.constants.js';
import type { ResolvedFactor, FactorSnapshot } from './base-carbone.types.js';

/**
 * Public service for resolving emission factors.
 *
 * Usage pattern from calculation.service.ts:
 *   const factor = await resolveFactorForMaterial('concrete');
 *   // always returns a ResolvedFactor — never throws for missing data
 *
 * Graceful degradation guarantee:
 *   - cache hit  → return cached factor
 *   - API ok     → resolve, score, cache, return
 *   - API error  → log warning, return local fallback
 *   - no match   → return local fallback
 */

export async function resolveFactorForMaterial(materialType: MaterialType): Promise<ResolvedFactor> {
  const cacheKey = `material:${materialType}`;
  const cached = baseCarboneCache.get(cacheKey);
  if (cached) return cached;

  const definition = MATERIAL_CATEGORY_DEFINITIONS[materialType];

  // 'other' has no meaningful aliases — skip API call entirely
  if (definition.aliases.length === 0) {
    return buildLocalFallback(definition);
  }

  // Try each alias until we find a match (stop at first hit)
  for (const alias of definition.aliases) {
    try {
      const response = await searchLines({ q: alias, size: 20 });
      const resolved = selectBestCandidate(response.results, definition);
      if (resolved) {
        baseCarboneCache.set(cacheKey, resolved);
        return resolved;
      }
    } catch (err) {
      // Log and continue to next alias / eventual fallback
      console.warn(`[BaseCarboneService] API error for alias "${alias}":`, err);
    }
  }

  // All aliases exhausted or failed — use local fallback
  const fallback = buildLocalFallback(definition);
  // Cache the fallback too (shorter TTL is not implemented for simplicity)
  baseCarboneCache.set(cacheKey, fallback);
  return fallback;
}

export async function resolveFactorForEnergy(energyUnit: EnergyUnit): Promise<ResolvedFactor> {
  const cacheKey = `energy:${energyUnit}`;
  const cached = baseCarboneCache.get(cacheKey);
  if (cached) return cached;

  const definition = ENERGY_CATEGORY_DEFINITIONS[energyUnit];

  for (const alias of definition.aliases) {
    try {
      const response = await searchLines({ q: alias, size: 20 });
      const resolved = selectBestCandidate(response.results, definition);
      if (resolved) {
        baseCarboneCache.set(cacheKey, resolved);
        return resolved;
      }
    } catch (err) {
      console.warn(`[BaseCarboneService] API error for energy alias "${alias}":`, err);
    }
  }

  const fallback = buildLocalFallback(definition);
  baseCarboneCache.set(cacheKey, fallback);
  return fallback;
}

/**
 * Resolves all factors for a full site calculation in one pass.
 * Returns a FactorSnapshot keyed by materialType or energyUnit.
 * Always succeeds — any individual failure returns a local fallback for that key.
 */
export async function resolveAllFactorsForSite(
  materialTypes: MaterialType[],
  energyUnit: EnergyUnit,
): Promise<{ snapshot: FactorSnapshot; overallSource: 'base_carbone_api' | 'local_fallback' | 'mixed' }> {
  const entries = await Promise.all([
    ...materialTypes.map(async (mt) => {
      const factor = await resolveFactorForMaterial(mt);
      return [mt, factor] as const;
    }),
    (async () => {
      const factor = await resolveFactorForEnergy(energyUnit);
      return [energyUnit, factor] as const;
    })(),
  ]);

  const snapshot: FactorSnapshot = Object.fromEntries(entries);

  const sources = new Set(Object.values(snapshot).map((f) => f.source));
  let overallSource: 'base_carbone_api' | 'local_fallback' | 'mixed';
  if (sources.size === 1) {
    overallSource = sources.has('base_carbone_api') ? 'base_carbone_api' : 'local_fallback';
  } else {
    overallSource = 'mixed';
  }

  return { snapshot, overallSource };
}

// ─── Helpers ──────────────────────────────────────────────────────────────

function buildLocalFallback(definition: {
  fallbackFactor: number;
  fallbackUnit: string;
  fallbackLabel: string;
}): ResolvedFactor {
  return {
    valueKgCo2ePerUnit: definition.fallbackFactor,
    unit: definition.fallbackUnit,
    label: definition.fallbackLabel,
    source: 'local_fallback',
  };
}
