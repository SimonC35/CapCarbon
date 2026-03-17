// ─── Impact zone types ─────────────────────────────────────────────────────

export type ZoneIntensity = 'low' | 'medium' | 'high' | 'critical';

export interface ImpactZoneDto {
  zoneId: string;
  label: string;
  co2Kg: number;
  percentageOfTotal: number;
  intensity: ZoneIntensity;
  contributors: string[];
}

export interface ImpactZonesResponseDto {
  siteId: string;
  totalCo2Kg: number;
  zones: ImpactZoneDto[];
  calculatedAt: string;
}
