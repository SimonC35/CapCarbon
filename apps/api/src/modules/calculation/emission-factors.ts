import type { MaterialType, EnergyUnit, MaterialQuantityUnit } from '@carbonsite/types';

/**
 * Calculation engine version.
 * Bump this when emission factors or formulas change so history entries
 * remain comparable to the version that produced them.
 */
export const CALCULATION_VERSION = '1.0.0';

/**
 * Construction emission factors (kg CO₂e per unit of material).
 *
 * Source: simplified values for MVP — replace with ADEME Base Carbone data for production.
 * https://base-empreinte.ademe.fr/
 */
export const MATERIAL_EMISSION_FACTORS: Record<
  MaterialType,
  Record<MaterialQuantityUnit, number | null>
> = {
  //               kg        t        m3       m2
  concrete:   { kg: 0.15,  t: 150,   m3: 375,  m2: null },
  steel:      { kg: 1.85,  t: 1850,  m3: null, m2: null },
  wood:       { kg: 0.46,  t: 460,   m3: 230,  m2: null },
  glass:      { kg: 0.85,  t: 850,   m3: null, m2: 12   },
  aluminum:   { kg: 8.24,  t: 8240,  m3: null, m2: null },
  brick:      { kg: 0.22,  t: 220,   m3: 440,  m2: null },
  insulation: { kg: 1.86,  t: 1860,  m3: 186,  m2: 3.5  },
  other:      { kg: 1.0,   t: 1000,  m3: 500,  m2: 10   },
};

/**
 * Energy emission factors (kg CO₂e per energy unit).
 *
 * French electricity grid average (2023): ~57 g CO₂e/kWh
 * Source: RTE, simplified for MVP.
 */
export const ENERGY_EMISSION_FACTORS: Record<EnergyUnit, number> = {
  kWh: 0.057,    // kg CO₂e per kWh
  MWh: 57,       // kg CO₂e per MWh
  GJ:  15.83,    // kg CO₂e per GJ  (1 GJ = 277.78 kWh)
  MJ:  0.01583,  // kg CO₂e per MJ
};

/**
 * Parking emission factor (kg CO₂e per parking space per year).
 * Accounts for surface area, lighting, and drainage.
 * Simplified assumption: ~250 kg CO₂e/space/year.
 */
export const PARKING_EMISSION_FACTOR_PER_SPACE_PER_YEAR = 250;
