// ─── Impact zone types ─────────────────────────────────────────────────────

export type ZoneIntensity = 'low' | 'medium' | 'high' | 'critical';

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
}

export interface ImpactZonesResponseDto {
  siteId: string;
  totalCo2Kg: number;
  zones: ImpactZoneDto[];
  /** ISO 8601 timestamp of the calculation this is based on */
  calculatedAt: string;
}
