import {
  MATERIAL_EMISSION_FACTORS,
  ENERGY_EMISSION_FACTORS,
  PARKING_EMISSION_FACTOR_PER_SPACE_PER_YEAR,
  CALCULATION_VERSION,
} from './emission-factors.js';
import type { CalculationBreakdown, SiteCalculationInput, MaterialInput } from './calculation.types.js';
import { AppError } from '../../shared/errors/AppError.js';

/**
 * Computes the CO₂ footprint (kg CO₂e) for a single material entry.
 * Returns null if the material/unit combination has no known factor.
 */
function computeMaterialCo2(material: MaterialInput): number {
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
 * Computes the full carbon footprint breakdown for a site.
 *
 * Formula (v1.0.0):
 *   constructionCo2Kg = Σ (material.quantity × factor[material.type][material.unit])
 *   parkingCo2Kg      = parkingSpaces × PARKING_EMISSION_FACTOR_PER_SPACE_PER_YEAR
 *   operationCo2Kg    = annualEnergyConsumption × ENERGY_EMISSION_FACTORS[energyUnit]
 *                       + parkingCo2Kg
 *   totalCo2Kg        = constructionCo2Kg + operationCo2Kg
 */
export function calculateSiteFootprint(input: SiteCalculationInput): CalculationBreakdown {
  const constructionCo2Kg = input.materials.reduce(
    (sum, material) => sum + computeMaterialCo2(material),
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
  };
}

function round(value: number, decimals = 2): number {
  return Math.round(value * 10 ** decimals) / 10 ** decimals;
}
