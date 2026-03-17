// ─── Comparison types ──────────────────────────────────────────────────────

export interface ComparisonSiteDto {
  id: string;
  name: string;
  areaSqm: number;
  employeeCount: number;
  totalCo2Kg: number;
  constructionCo2Kg: number;
  operationCo2Kg: number;
  co2PerSqm: number | null;
  co2PerEmployee: number | null;
  factorSource: string | null;
  calculatedAt: string; // ISO 8601
}

export interface ComparisonSummary {
  /** Site with the highest total CO₂ */
  highestEmitterId: string;
  /** Site with the lowest CO₂ per m² (best normalized performer) */
  bestNormalizedId: string | null;
  /** Average total CO₂ across compared sites */
  avgTotalCo2Kg: number;
  /** Average CO₂ per m² across compared sites (null if any site has no area) */
  avgCo2PerSqm: number | null;
}

export interface ComparisonResponseDto {
  sites: ComparisonSiteDto[];
  summary: ComparisonSummary;
}

export interface ComparisonRequestDto {
  siteIds: string[];
}
