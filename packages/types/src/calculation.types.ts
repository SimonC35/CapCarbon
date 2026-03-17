// ─── Calculation DTOs ─────────────────────────────────────────────────────────

export interface CalculationResultDto {
  id: string;
  siteId: string;
  constructionCo2Kg: number;   // kg CO₂e from construction materials
  operationCo2Kg: number;      // kg CO₂e from annual energy consumption
  totalCo2Kg: number;          // constructionCo2Kg + operationCo2Kg
  co2PerSqm: number | null;    // totalCo2Kg / areaSqm
  co2PerEmployee: number | null; // totalCo2Kg / employeeCount
  calculationVersion: string;  // semver-like string, e.g. "1.0.0"
  // Palier 3 — factor traceability (undefined on pre-Palier 3 records)
  factorSource?: string;       // 'base_carbone_api' | 'local_fallback' | 'mixed'
  createdAt: string;           // ISO 8601
}

export interface CalculationHistoryDto {
  entries: CalculationResultDto[];
}
