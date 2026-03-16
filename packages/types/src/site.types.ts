import type { CalculationResultDto } from './calculation.types.js';

// ─── Site DTOs ────────────────────────────────────────────────────────────────

export type EnergyUnit = 'kWh' | 'MWh' | 'GJ' | 'MJ';

export type MaterialType =
  | 'concrete'
  | 'steel'
  | 'wood'
  | 'glass'
  | 'aluminum'
  | 'brick'
  | 'insulation'
  | 'other';

export type MaterialQuantityUnit = 'kg' | 't' | 'm3' | 'm2';

// ─── Request DTOs (frontend → backend) ────────────────────────────────────────

export interface CreateSiteMaterialDto {
  materialType: MaterialType;
  quantity: number;
  quantityUnit: MaterialQuantityUnit;
}

export interface CreateSiteDto {
  name: string;
  description?: string | undefined;
  areaSqm: number;
  parkingSpaces: number;
  annualEnergyConsumption: number;
  energyUnit: EnergyUnit;
  employeeCount: number;
  materials: CreateSiteMaterialDto[];
}

export interface UpdateSiteDto {
  name?: string;
  description?: string;
  areaSqm?: number;
  parkingSpaces?: number;
  annualEnergyConsumption?: number;
  energyUnit?: EnergyUnit;
  employeeCount?: number;
  materials?: CreateSiteMaterialDto[];
}

// ─── Response DTOs (backend → frontend) ───────────────────────────────────────

export interface SiteMaterialDto {
  id: string;
  materialType: MaterialType;
  quantity: number;
  quantityUnit: MaterialQuantityUnit;
  createdAt: string; // ISO 8601
}

export interface SiteDto {
  id: string;
  name: string;
  description: string | null;
  areaSqm: number;
  parkingSpaces: number;
  annualEnergyConsumption: number;
  energyUnit: EnergyUnit;
  employeeCount: number;
  materials: SiteMaterialDto[];
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export interface SiteListItemDto {
  id: string;
  name: string;
  description: string | null;
  areaSqm: number;
  employeeCount: number;
  createdAt: string;
  updatedAt: string;
  latestCalculation: CalculationResultDto | null;
}
