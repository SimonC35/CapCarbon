// ─── Reporting types ───────────────────────────────────────────────────────

export interface ReportSiteInfo {
  id: string;
  name: string;
  description: string | null;
  areaSqm: number;
  employeeCount: number;
  parkingSpaces: number;
  annualEnergyConsumption: number;
  energyUnit: string;
}

export interface ReportKpis {
  totalCo2Kg: number;
  constructionCo2Kg: number;
  operationCo2Kg: number;
  co2PerSqm: number | null;
  co2PerEmployee: number | null;
  calculationVersion: string;
  factorSource: string | null;
  calculatedAt: string;
}

export interface ReportMaterial {
  materialType: string;
  quantity: number;
  quantityUnit: string;
}

export interface ReportHistoryEntry {
  calculatedAt: string;
  totalCo2Kg: number;
  factorSource: string | null;
}

export interface SiteReportData {
  generatedAt: string;
  generatedBy: string;
  site: ReportSiteInfo;
  kpis: ReportKpis;
  materials: ReportMaterial[];
  history: ReportHistoryEntry[];
}
