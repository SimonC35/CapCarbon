import type { EnergyUnit, MaterialType, MaterialQuantityUnit } from '@carbonsite/types';

export interface MaterialInput {
  materialType: MaterialType;
  quantity: number;
  quantityUnit: MaterialQuantityUnit;
}

export interface SiteCalculationInput {
  areaSqm: number;
  parkingSpaces: number;
  annualEnergyConsumption: number;
  energyUnit: EnergyUnit;
  employeeCount: number;
  materials: MaterialInput[];
}

export interface CalculationBreakdown {
  constructionCo2Kg: number;
  operationCo2Kg: number;
  parkingCo2Kg: number;
  totalCo2Kg: number;
  co2PerSqm: number | null;
  co2PerEmployee: number | null;
  calculationVersion: string;
}
