// ─── Impact zone types ─────────────────────────────────────────────────────

export type ZoneIntensity = 'low' | 'medium' | 'high' | 'critical';

export interface ContributorBreakdownDto {
  /** Contributor name (material type, energy unit, or 'parking') */
  name: string;
  /** CO₂ contribution of this individual source in its zone (kg CO₂e) */
  co2Kg: number;
}

export interface ImpactZoneDto {
  /** Stable identifier for the zone */
  zoneId: string;
  /** Human-readable French label */
  label: string;
  /** Total CO₂ contribution of this zone (kg CO₂e) */
  co2Kg: number;
  /** Percentage share of total site CO₂ */
  percentageOfTotal: number;
  /** Intensity level for visual heat encoding */
  intensity: ZoneIntensity;
  /** Material types or factors that contribute to this zone */
  contributors: string[];
  /** Per-contributor CO₂ breakdown — used to build the material × zone matrix */
  contributorBreakdown: ContributorBreakdownDto[];
}

export interface ImpactZonesResponseDto {
  siteId: string;
  totalCo2Kg: number;
  zones: ImpactZoneDto[];
  /** ISO 8601 timestamp of the calculation this is based on */
  calculatedAt: string;
}
