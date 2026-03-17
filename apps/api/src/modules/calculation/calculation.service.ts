import {
  MATERIAL_EMISSION_FACTORS,
  ENERGY_EMISSION_FACTORS,
  PARKING_EMISSION_FACTOR_PER_SPACE_PER_YEAR,
  CALCULATION_VERSION,
} from './emission-factors.js';
import type {
  CalculationBreakdown,
  SiteCalculationInput,
  MaterialInput,
  MaterialBreakdownEntry,
} from './calculation.types.js';
import { AppError } from '../../shared/errors/AppError.js';
import type { FactorSnapshot } from '../base-carbone/base-carbone.types.js';

// ─── Local (synchronous) calculation ──────────────────────────────────────

/**
 * Computes a material's CO₂ contribution using local emission factors.
 * Used as fallback and for synchronous paths (e.g. recalculate without
 * re-fetching Base Carbone for every call).
 */
function computeMaterialCo2Local(material: MaterialInput): number {
  const factorsByUnit = MATERIAL_EMISSION_FACTORS[material.materialType];
  const factor = factorsByUnit[material.quantityUnit];

  if (factor === null || factor === undefined) {
    throw AppError.validationError(
      `No emission factor available for material "${material.materialType}" with unit "${material.quantityUnit}". ` +
        `Please use a supported unit.`,
    );
  }

  return material.quantity * factor;
}

/**
 * Synchronous calculation using only local emission factors.
 * Used for quick paths and backward compatibility.
 *
 * Formula (v1.0.0):
 *   constructionCo2Kg = Σ (material.quantity × factor[material.type][material.unit])
 *   parkingCo2Kg      = parkingSpaces × PARKING_EMISSION_FACTOR_PER_SPACE_PER_YEAR
 *   energyCo2Kg       = annualEnergyConsumption × ENERGY_EMISSION_FACTORS[energyUnit]
 *   operationCo2Kg    = energyCo2Kg + parkingCo2Kg
 *   totalCo2Kg        = constructionCo2Kg + operationCo2Kg
 */
export function calculateSiteFootprint(input: SiteCalculationInput): CalculationBreakdown {
  const constructionCo2Kg = input.materials.reduce(
    (sum, material) => sum + computeMaterialCo2Local(material),
    0,
  );

  const energyFactor = ENERGY_EMISSION_FACTORS[input.energyUnit];
  const energyCo2Kg = input.annualEnergyConsumption * energyFactor;

  const parkingCo2Kg = input.parkingSpaces * PARKING_EMISSION_FACTOR_PER_SPACE_PER_YEAR;

  const operationCo2Kg = energyCo2Kg + parkingCo2Kg;
  const totalCo2Kg = constructionCo2Kg + operationCo2Kg;

  const co2PerSqm = input.areaSqm > 0 ? totalCo2Kg / input.areaSqm : null;
  const co2PerEmployee = input.employeeCount > 0 ? totalCo2Kg / input.employeeCount : null;

  return {
    constructionCo2Kg: round(constructionCo2Kg),
    operationCo2Kg: round(operationCo2Kg),
    parkingCo2Kg: round(parkingCo2Kg),
    totalCo2Kg: round(totalCo2Kg),
    co2PerSqm: co2PerSqm !== null ? round(co2PerSqm) : null,
    co2PerEmployee: co2PerEmployee !== null ? round(co2PerEmployee) : null,
    calculationVersion: CALCULATION_VERSION,
    factorSource: 'local_fallback',
  };
}

// ─── Enriched (async) calculation with Base Carbone factors ───────────────

/**
 * Computes a material's CO₂ contribution using a resolved factor from the
 * Base Carbone service. Falls back to local factor if the resolved factor
 * unit doesn't match the material's input unit.
 *
 * Unit mismatch strategy (documented assumption):
 *   If the resolved factor's unit differs from the material's input unit,
 *   we fall back to the local factor for that material rather than attempting
 *   a potentially incorrect unit conversion. This is conservative and safe.
 */
function computeMaterialCo2WithFactor(
  material: MaterialInput,
  resolvedFactor: FactorSnapshot[string] | undefined,
): { co2Kg: number; factorLabel: string; factorSource: string } {
  if (resolvedFactor && resolvedFactor.unit === material.quantityUnit) {
    return {
      co2Kg: material.quantity * resolvedFactor.valueKgCo2ePerUnit,
      factorLabel: resolvedFactor.label,
      factorSource: resolvedFactor.source,
    };
  }

  // Unit mismatch or no resolved factor → local fallback
  const localFactor = MATERIAL_EMISSION_FACTORS[material.materialType][material.quantityUnit];
  if (localFactor === null || localFactor === undefined) {
    throw AppError.validationError(
      `No emission factor available for material "${material.materialType}" with unit "${material.quantityUnit}".`,
    );
  }

  return {
    co2Kg: material.quantity * localFactor,
    factorLabel: `${material.materialType} (local fallback)`,
    factorSource: 'local_fallback',
  };
}

export interface EnrichedCalculationResult {
  breakdown: CalculationBreakdown;
  materialBreakdown: MaterialBreakdownEntry[];
}

/**
 * Async enriched calculation using resolved Base Carbone factors.
 * Accepts a pre-resolved FactorSnapshot so this function stays pure
 * (factor resolution happens in site.service.ts via BaseCarboneService).
 */
export function calculateSiteFootprintEnriched(
  input: SiteCalculationInput,
  factorSnapshot: FactorSnapshot,
  overallSource: string,
): EnrichedCalculationResult {
  const materialBreakdown: MaterialBreakdownEntry[] = [];

  let constructionCo2Kg = 0;
  for (const material of input.materials) {
    const resolved = factorSnapshot[material.materialType];
    const { co2Kg, factorLabel, factorSource } = computeMaterialCo2WithFactor(material, resolved);
    constructionCo2Kg += co2Kg;
    materialBreakdown.push({
      materialType: material.materialType,
      quantity: material.quantity,
      quantityUnit: material.quantityUnit,
      co2Kg: round(co2Kg),
      factorLabel,
      factorSource,
    });
  }

  const energyResolved = factorSnapshot[input.energyUnit];
  let energyCo2Kg: number;
  if (energyResolved && energyResolved.unit === input.energyUnit) {
    energyCo2Kg = input.annualEnergyConsumption * energyResolved.valueKgCo2ePerUnit;
  } else {
    energyCo2Kg = input.annualEnergyConsumption * ENERGY_EMISSION_FACTORS[input.energyUnit];
  }

  const parkingCo2Kg = input.parkingSpaces * PARKING_EMISSION_FACTOR_PER_SPACE_PER_YEAR;
  const operationCo2Kg = energyCo2Kg + parkingCo2Kg;
  const totalCo2Kg = constructionCo2Kg + operationCo2Kg;

  const co2PerSqm = input.areaSqm > 0 ? totalCo2Kg / input.areaSqm : null;
  const co2PerEmployee = input.employeeCount > 0 ? totalCo2Kg / input.employeeCount : null;

  const breakdown: CalculationBreakdown = {
    constructionCo2Kg: round(constructionCo2Kg),
    operationCo2Kg: round(operationCo2Kg),
    parkingCo2Kg: round(parkingCo2Kg),
    totalCo2Kg: round(totalCo2Kg),
    co2PerSqm: co2PerSqm !== null ? round(co2PerSqm) : null,
    co2PerEmployee: co2PerEmployee !== null ? round(co2PerEmployee) : null,
    calculationVersion: CALCULATION_VERSION,
    factorSource: overallSource,
    externalFactorSnapshot: factorSnapshot as Record<string, unknown>,
  };

  return { breakdown, materialBreakdown };
}

// ─── Shared helper ─────────────────────────────────────────────────────────

function round(value: number, decimals = 2): number {
  return Math.round(value * 10 ** decimals) / 10 ** decimals;
}
