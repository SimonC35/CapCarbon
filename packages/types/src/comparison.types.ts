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
  calculatedAt: string;
}

export interface ComparisonSummary {
  highestEmitterId: string;
  bestNormalizedId: string | null;
  avgTotalCo2Kg: number;
  avgCo2PerSqm: number | null;
}

export interface ComparisonResponseDto {
  sites: ComparisonSiteDto[];
  summary: ComparisonSummary;
}

export interface ComparisonRequestDto {
  siteIds: string[];
}
