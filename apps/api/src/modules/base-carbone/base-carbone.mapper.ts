import type { BaseCarboneRawLine } from './base-carbone.types.js';
import type { ResolvedFactor } from './base-carbone.types.js';
import type { CategoryDefinition } from './base-carbone.constants.js';
import { API_FIELDS, UNIT_NORMALISATION, STATUT_VALIDE } from './base-carbone.constants.js';

/**
 * Scoring and mapping layer for Base Carbone API results.
 *
 * Scoring heuristics (higher = better):
 *   +3  alias appears at the start of Nom_base_français
 *   +2  alias appears anywhere in Nom_base_français
 *   +1  alias appears in Nom_poste_français
 *   +2  preferred unit is an exact match
 *   +1  Total_poste_non_décomposé is non-null and > 0
 *   -99 Total_poste_non_décomposé is null or 0 (unusable record)
 *
 * Tie-breaking: highest Total value wins.
 */

interface ScoredCandidate {
  line: BaseCarboneRawLine;
  score: number;
  normalisedUnit: string;
}

/**
 * Converts a single raw line (fetched by ID) directly to a ResolvedFactor.
 * Returns null if the line has no usable total value.
 */
export function lineToResolvedFactor(
  line: BaseCarboneRawLine,
  definition: CategoryDefinition,
): ResolvedFactor | null {
  const total = line[API_FIELDS.TOTAL];
  if (total === null || total === undefined || total <= 0) return null;

  const normalisedUnit = normaliseUnit(line[API_FIELDS.UNIT] ?? '');
  const categoryCode = line[API_FIELDS.CATEGORY_CODE];

  return {
    valueKgCo2ePerUnit: total,
    unit: normalisedUnit || definition.fallbackUnit,
    label: line[API_FIELDS.NAME] ?? definition.fallbackLabel,
    source: 'base_carbone_api',
    ...(categoryCode ? { externalId: categoryCode } : {}),
  };
}

export function selectBestCandidate(
  lines: BaseCarboneRawLine[],
  definition: CategoryDefinition,
): ResolvedFactor | null {
  if (lines.length === 0) return null;

  const candidates: ScoredCandidate[] = lines
    .filter((line) => line[API_FIELDS.STATUT] === STATUT_VALIDE)
    .map((line) => ({
      line,
      score: scoreCandidate(line, definition),
      normalisedUnit: normaliseUnit(line[API_FIELDS.UNIT] ?? ''),
    }))
    .filter((c) => c.score > -50);

  if (candidates.length === 0) return null;

  candidates.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const aTotal = a.line[API_FIELDS.TOTAL] ?? 0;
    const bTotal = b.line[API_FIELDS.TOTAL] ?? 0;
    return bTotal - aTotal;
  });

  const best = candidates[0];
  if (!best) return null;

  const total = best.line[API_FIELDS.TOTAL];
  if (total === null || total === undefined || total <= 0) return null;

  const categoryCode = best.line[API_FIELDS.CATEGORY_CODE];
  const resolvedFactor: ResolvedFactor = {
    valueKgCo2ePerUnit: total,
    unit: best.normalisedUnit || definition.fallbackUnit,
    label: best.line[API_FIELDS.NAME] ?? definition.fallbackLabel,
    source: 'base_carbone_api',
    ...(categoryCode ? { externalId: categoryCode } : {}),
  };

  return resolvedFactor;
}

function scoreCandidate(line: BaseCarboneRawLine, definition: CategoryDefinition): number {
  const name = (line[API_FIELDS.NAME] ?? '').toLowerCase();
  const poste = (line[API_FIELDS.NOM_POSTE] ?? '').toLowerCase();
  const rawUnit = (line[API_FIELDS.UNIT] ?? '').toLowerCase();
  const total = line[API_FIELDS.TOTAL];

  let score = 0;

  if (total === null || total === undefined || total <= 0) {
    return -99;
  }

  score += 1;

  for (const alias of definition.aliases) {
    const aliasLower = alias.toLowerCase();
    if (name.startsWith(aliasLower)) {
      score += 3;
      break;
    } else if (name.includes(aliasLower)) {
      score += 2;
      break;
    } else if (poste.includes(aliasLower)) {
      score += 1;
      break;
    }
  }

  const normUnit = normaliseUnit(rawUnit);
  for (const preferred of definition.preferredUnits) {
    if (normUnit === preferred) {
      score += 2;
      break;
    }
  }

  return score;
}

function normaliseUnit(raw: string): string {
  const trimmed = raw?.trim() ?? '';
  if (trimmed in UNIT_NORMALISATION) {
    return UNIT_NORMALISATION[trimmed] as string;
  }
  const lower = trimmed.toLowerCase();
  for (const [key, value] of Object.entries(UNIT_NORMALISATION)) {
    if (key.toLowerCase() === lower) return value as string;
  }
  return trimmed;
}
