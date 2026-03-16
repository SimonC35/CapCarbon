// ─── Dashboard DTOs ────────────────────────────────────────────────────────────

export interface DashboardKpiDto {
  totalSites: number;
  totalCo2Kg: number;
  constructionCo2Kg: number;
  operationCo2Kg: number;
  avgCo2PerSqm: number | null;
  avgCo2PerEmployee: number | null;
}

export interface DashboardSiteItemDto {
  id: string;
  name: string;
  areaSqm: number;
  employeeCount: number;
  latestTotalCo2Kg: number | null;
  latestConstructionCo2Kg: number | null;
  latestOperationCo2Kg: number | null;
  createdAt: string; // ISO 8601
}

export interface DashboardSummaryDto {
  kpi: DashboardKpiDto;
  topSites: DashboardSiteItemDto[];   // top 5 by totalCo2Kg
  recentSites: DashboardSiteItemDto[]; // last 5 created
}
