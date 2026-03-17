import type { MaterialType, EnergyUnit } from '@carbonsite/types';
import { getLineById, searchLines } from './base-carbone.client.js';
import { lineToResolvedFactor, selectBestCandidate } from './base-carbone.mapper.js';
import { baseCarboneCache } from './base-carbone.cache.js';
import {
  MATERIAL_IDS,
  MATERIAL_CATEGORY_DEFINITIONS,
  ENERGY_CATEGORY_DEFINITIONS,
} from './base-carbone.constants.js';
import type { ResolvedFactor, FactorSnapshot } from './base-carbone.types.js';

/**
 * Public service for resolving emission factors.
 *
 * Resolution order for materials:
 *   1. Cache hit → return cached factor
 *   2. Direct ID lookup (MATERIAL_IDS) → fast, deterministic
 *   3. Local fallback
 *
 * Graceful degradation guarantee: always returns a ResolvedFactor, never throws.
 */

export async function resolveFactorForMaterial(materialType: MaterialType): Promise<ResolvedFactor> {
  const cacheKey = `material:${materialType}`;
  const cached = baseCarboneCache.get(cacheKey);
  if (cached) return cached;

  const definition = MATERIAL_CATEGORY_DEFINITIONS[materialType];
  const ademeId = MATERIAL_IDS[materialType];

  // No definition means unsupported type (insulation, other) — return minimal fallback
  if (!definition) {
    return { valueKgCo2ePerUnit: 1, unit: 'kg', label: materialType, source: 'local_fallback' };
  }

  // Direct lookup by ADEME line ID
  if (ademeId !== undefined) {
    console.log(`[BaseCarboneService] → appel API ADEME pour "${materialType}" (id ${ademeId})`);
    try {
      const line = await getLineById(ademeId);
      const resolved = lineToResolvedFactor(line, definition);
      if (resolved) {
        console.log(`[BaseCarboneService] ✓ "${materialType}" résolu via API : ${resolved.valueKgCo2ePerUnit} ${resolved.unit} (${resolved.label})`);
        baseCarboneCache.set(cacheKey, resolved);
        return resolved;
      }
      console.warn(`[BaseCarboneService] ✗ "${materialType}" : ligne trouvée mais valeur inutilisable`);
    } catch (err) {
      console.warn(`[BaseCarboneService] ✗ API error pour "${materialType}" (id ${ademeId}) :`, err);
    }
  }

  // Fallback to local factor
  console.warn(`[BaseCarboneService] ⚠ "${materialType}" : fallback local utilisé`);
  const fallback = buildLocalFallback(definition);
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
  console.log(`[BaseCarboneService] resolveAllFactorsForSite — matériaux: [${materialTypes.join(', ')}], énergie: ${energyUnit}`);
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

  console.log(`[BaseCarboneService] source globale : ${overallSource}`);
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
