import type { SiteDto } from '@carbonsite/types';
import type { CalculationResultDto } from '@carbonsite/types';
import type { ImpactZoneDto, ImpactZonesResponseDto, ZoneIntensity } from './impact-zones.types.js';
import {
  MATERIAL_EMISSION_FACTORS,
  ENERGY_EMISSION_FACTORS,
  PARKING_EMISSION_FACTOR_PER_SPACE_PER_YEAR,
} from '../calculation/emission-factors.js';

/**
 * Zone definitions.
 *
 * Each zone groups a set of material types and/or emission source types.
 * CO₂ contribution is derived from the site's material list and latest calculation.
 *
 * This is intentionally NOT a GIS system. It is a weighted impact intensity board
 * that helps identify the highest-impact sources within a site model.
 */

interface ZoneDefinition {
  zoneId: string;
  label: string;
  materialTypes: string[];
}

const ZONE_DEFINITIONS: ZoneDefinition[] = [
  {
    zoneId: 'shell',
    label: 'Enveloppe du bâtiment',
    materialTypes: ['concrete', 'brick', 'glass'],
  },
  {
    zoneId: 'structure',
    label: 'Structure porteuse',
    materialTypes: ['steel', 'aluminum'],
  },
  {
    zoneId: 'interior',
    label: 'Aménagements intérieurs',
    materialTypes: ['wood'],
  },
];

// Energy and parking zones are computed separately from the aggregated calculation.

/**
 * Computes the zone-based impact breakdown for a site.
 *
 * Strategy:
 * - Material zones: re-compute CO₂ per zone from the site's material list using local factors.
 *   This gives per-zone granularity that isn't stored in the aggregated CalculationHistory.
 * - Energy zone: derived from latest calculation's operationCo2Kg minus parking.
 * - Parking zone: derived from latest calculation's parkingCo2Kg field.
 *
 * Assumption: zone CO₂ values use local factors for simplicity. The total may differ
 * slightly from the stored calculation if Base Carbone factors were used — but the
 * proportions (percentages) remain meaningful for impact visualization.
 */
export function computeImpactZones(
  site: SiteDto,
  latestCalc: CalculationResultDto,
): ImpactZonesResponseDto {
  const totalCo2Kg = latestCalc.totalCo2Kg;

  // ── Material zones ─────────────────────────────────────────────────────
  const materialZones: ImpactZoneDto[] = ZONE_DEFINITIONS.map((def) => {
    const zoneMaterials = site.materials.filter((m) =>
      def.materialTypes.includes(m.materialType),
    );

    const contributorBreakdown = zoneMaterials.map((m) => {
      const factor = MATERIAL_EMISSION_FACTORS[m.materialType]?.[m.quantityUnit];
      return { name: m.materialType, co2Kg: round(factor ? m.quantity * factor : 0) };
    });

    const co2Kg = contributorBreakdown.reduce((sum, c) => sum + c.co2Kg, 0);
    const percentageOfTotal = totalCo2Kg > 0 ? (co2Kg / totalCo2Kg) * 100 : 0;

    return {
      zoneId: def.zoneId,
      label: def.label,
      co2Kg: round(co2Kg),
      percentageOfTotal: round(percentageOfTotal),
      intensity: toIntensity(percentageOfTotal),
      contributors: zoneMaterials.map((m) => m.materialType),
      contributorBreakdown,
    };
  });

  // ── Parking zone ────────────────────────────────────────────────────────
  const parkingCo2Kg = site.parkingSpaces * PARKING_EMISSION_FACTOR_PER_SPACE_PER_YEAR;
  const parkingPct = totalCo2Kg > 0 ? (parkingCo2Kg / totalCo2Kg) * 100 : 0;

  const parkingZone: ImpactZoneDto = {
    zoneId: 'mobility',
    label: 'Parking & mobilité',
    co2Kg: round(parkingCo2Kg),
    percentageOfTotal: round(parkingPct),
    intensity: toIntensity(parkingPct),
    contributors: ['parking'],
    contributorBreakdown: [{ name: 'parking', co2Kg: round(parkingCo2Kg) }],
  };

  // ── Energy zone ─────────────────────────────────────────────────────────
  const energyCo2Kg =
    site.annualEnergyConsumption * ENERGY_EMISSION_FACTORS[site.energyUnit] - parkingCo2Kg;
  // Note: operationCo2Kg = energy + parking, so energy = operation - parking
  const clampedEnergyCo2Kg = Math.max(0, energyCo2Kg);
  const energyPct = totalCo2Kg > 0 ? (clampedEnergyCo2Kg / totalCo2Kg) * 100 : 0;

  const energyZone: ImpactZoneDto = {
    zoneId: 'energy',
    label: 'Consommation énergétique',
    co2Kg: round(clampedEnergyCo2Kg),
    percentageOfTotal: round(energyPct),
    intensity: toIntensity(energyPct),
    contributors: [site.energyUnit],
    contributorBreakdown: [{ name: site.energyUnit, co2Kg: round(clampedEnergyCo2Kg) }],
  };

  const zones = [...materialZones, energyZone, parkingZone].sort(
    (a, b) => b.co2Kg - a.co2Kg,
  );

  return {
    siteId: site.id,
    totalCo2Kg,
    zones,
    calculatedAt: latestCalc.createdAt,
  };
}

// ─── Helpers ───────────────────────────────────────────────────────────────

/**
 * Converts a percentage share into an intensity label for visual encoding.
 * Thresholds:
 *   < 10%   → low
 *   10–25%  → medium
 *   25–40%  → high
 *   > 40%   → critical
 */
function toIntensity(pct: number): ZoneIntensity {
  if (pct >= 40) return 'critical';
  if (pct >= 25) return 'high';
  if (pct >= 10) return 'medium';
  return 'low';
}

function round(value: number, decimals = 2): number {
  return Math.round(value * 10 ** decimals) / 10 ** decimals;
}
