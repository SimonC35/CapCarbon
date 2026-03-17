import type { MaterialType, EnergyUnit, MaterialQuantityUnit } from '@carbonsite/types';

// ─── API field names ───────────────────────────────────────────────────────
// Centralised here so raw ADEME field names never scatter across the codebase.

export const API_FIELDS = {
  NAME: 'Nom_base_français',
  CATEGORY_CODE: 'Code_de_la_catégorie',
  UNIT: 'Unité_français',
  TYPE_POSTE: 'Type_poste',
  NOM_POSTE: 'Nom_poste_français',
  TOTAL: 'Total_poste_non_décomposé',
  CO2F: 'CO2f',
} as const;

// ─── Unit normalisation map ────────────────────────────────────────────────
// Maps French unit strings from the API to our internal canonical unit keys.

export const UNIT_NORMALISATION: Record<string, MaterialQuantityUnit | EnergyUnit> = {
  'kg':    'kg',
  'kg CO2e': 'kg',   // treat as kg-basis
  't':     't',
  'tonne': 't',
  'kWh':   'kWh',
  'kWh ef': 'kWh',
  'MWh':   'MWh',
  'GJ':    'GJ',
  'MJ':    'MJ',
  'm3':    'm3',
  'm²':    'm2',
  'm2':    'm2',
};

// ─── Canonical category definitions ───────────────────────────────────────
// For each internal material/energy key we define:
//   - French search aliases (used to query the API)
//   - preferred unit preference order (first matching unit wins)
//   - local fallback factor (kg CO₂e per the first preferred unit)
//   - fallback label

export interface CategoryDefinition {
  aliases: string[];
  preferredUnits: Array<MaterialQuantityUnit | EnergyUnit>;
  fallbackFactor: number;
  fallbackUnit: MaterialQuantityUnit | EnergyUnit;
  fallbackLabel: string;
}

export const MATERIAL_CATEGORY_DEFINITIONS: Record<MaterialType, CategoryDefinition> = {
  concrete: {
    aliases: ['béton', 'béton armé', 'béton prêt à l\'emploi'],
    preferredUnits: ['t', 'kg', 'm3'],
    fallbackFactor: 150,
    fallbackUnit: 't',
    fallbackLabel: 'Béton (fallback local — ADEME Base Carbone)',
  },
  steel: {
    aliases: ['acier', 'acier de construction', 'acier laminé'],
    preferredUnits: ['t', 'kg'],
    fallbackFactor: 1850,
    fallbackUnit: 't',
    fallbackLabel: 'Acier (fallback local — ADEME Base Carbone)',
  },
  wood: {
    aliases: ['bois', 'bois lamellé', 'bois massif', 'bois de structure'],
    preferredUnits: ['t', 'kg', 'm3'],
    fallbackFactor: 460,
    fallbackUnit: 't',
    fallbackLabel: 'Bois (fallback local — ADEME Base Carbone)',
  },
  glass: {
    aliases: ['verre', 'vitrage', 'verre plat'],
    preferredUnits: ['t', 'kg', 'm2'],
    fallbackFactor: 850,
    fallbackUnit: 't',
    fallbackLabel: 'Verre (fallback local — ADEME Base Carbone)',
  },
  aluminum: {
    aliases: ['aluminium', 'aluminium extrudé', 'aluminium laminé'],
    preferredUnits: ['t', 'kg'],
    fallbackFactor: 8240,
    fallbackUnit: 't',
    fallbackLabel: 'Aluminium (fallback local — ADEME Base Carbone)',
  },
  brick: {
    aliases: ['brique', 'brique de construction', 'brique creuse'],
    preferredUnits: ['t', 'kg', 'm3'],
    fallbackFactor: 220,
    fallbackUnit: 't',
    fallbackLabel: 'Brique (fallback local — ADEME Base Carbone)',
  },
  insulation: {
    aliases: ['isolant', 'isolation thermique', 'laine de verre', 'laine de roche'],
    preferredUnits: ['t', 'kg', 'm3'],
    fallbackFactor: 1860,
    fallbackUnit: 't',
    fallbackLabel: 'Isolant (fallback local — ADEME Base Carbone)',
  },
  other: {
    aliases: [],  // no meaningful alias — always falls back
    preferredUnits: ['kg', 't'],
    fallbackFactor: 1.0,
    fallbackUnit: 'kg',
    fallbackLabel: 'Matériau générique (fallback local)',
  },
};

export const ENERGY_CATEGORY_DEFINITIONS: Record<EnergyUnit, CategoryDefinition> = {
  kWh: {
    aliases: ['électricité', 'électricité réseau', 'mix électrique français'],
    preferredUnits: ['kWh'],
    fallbackFactor: 0.057,
    fallbackUnit: 'kWh',
    fallbackLabel: 'Électricité réseau français (fallback local — RTE 2023)',
  },
  MWh: {
    aliases: ['électricité', 'mix électrique français'],
    preferredUnits: ['MWh', 'kWh'],
    fallbackFactor: 57,
    fallbackUnit: 'MWh',
    fallbackLabel: 'Électricité réseau français MWh (fallback local)',
  },
  GJ: {
    aliases: ['gaz naturel', 'énergie'],
    preferredUnits: ['GJ'],
    fallbackFactor: 15.83,
    fallbackUnit: 'GJ',
    fallbackLabel: 'Énergie GJ (fallback local)',
  },
  MJ: {
    aliases: ['gaz naturel', 'énergie'],
    preferredUnits: ['MJ'],
    fallbackFactor: 0.01583,
    fallbackUnit: 'MJ',
    fallbackLabel: 'Énergie MJ (fallback local)',
  },
};
