// ─── Raw API response shapes ───────────────────────────────────────────────
// These types mirror the ADEME / data.gouv.fr Base Carbone open-data API.
// Field names match the French column names exposed by the dataset.
// NEVER let these types leak outside the base-carbone module.

export interface BaseCarboneRawLine {
  /** Factor name in French */
  'Nom_base_français': string;
  /** Category code */
  'Code_de_la_catégorie': string;
  /** Unit in French */
  'Unité_français': string;
  /** Post type / category name */
  'Type_poste': string;
  /** Post name in French */
  'Nom_poste_français': string;
  /** Total undecomposed post value (kg CO₂e per unit) */
  'Total_poste_non_décomposé': number | null;
  /** Validity status — only 'Valide générique' entries should be used */
  "Statut_de_l'élément": string | null;
  /** ADEME element identifier (numeric string) */
  "Identifiant_de_l'élément": string | null;
  /** Fossil CO₂ component */
  'CO2f': number | null;
  /** Fossil CH4 component */
  'CH4f': number | null;
  /** Biogenic CH4 component */
  'CH4b': number | null;
  /** N2O component */
  'N2O': number | null;
  /** Biogenic CO₂ component */
  'CO2b': number | null;
}

export interface BaseCarboneLinesResponse {
  total: number;
  results: BaseCarboneRawLine[];
}

// ─── Internal resolved factor ──────────────────────────────────────────────

export type FactorSource = 'base_carbone_api' | 'local_fallback';

/**
 * A resolved emission factor ready for use in calculations.
 * This is the only shape that leaves the base-carbone module.
 */
export interface ResolvedFactor {
  /** kg CO₂e per unit */
  valueKgCo2ePerUnit: number;
  /** Canonical unit used (kg, t, kWh, MWh, m3, m2) */
  unit: string;
  /** Human-readable label for UI / PDF display */
  label: string;
  /** Where the factor came from */
  source: FactorSource;
  /** ADEME internal ID if resolved from API (undefined for local fallbacks) */
  externalId?: string;
}

/**
 * Snapshot of all factors used for a calculation run.
 * Stored as JSON in CalculationHistory.externalFactorSnapshot.
 */
export type FactorSnapshot = Record<string, ResolvedFactor>;
