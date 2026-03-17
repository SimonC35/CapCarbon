import { env } from '../../shared/config/env.js';
import type { BaseCarboneLinesResponse } from './base-carbone.types.js';
import { API_FIELDS } from './base-carbone.constants.js';

/**
 * Low-level HTTP client for the ADEME / data.gouv.fr Base Carbone open-data API.
 *
 * API base: https://data.ademe.fr/data-fair/api/v1/datasets/base-carboneademe
 * Documentation: https://data.ademe.fr/datasets/base-carboneademe
 *
 * This client is intentionally minimal: it only wraps the /lines endpoint
 * used for keyword search. All field mapping and scoring lives in the mapper.
 *
 * Assumptions:
 * - No API key required for public read access.
 * - Rate limit is ~10 req/s per IP; our cache layer keeps actual call volume low.
 * - The 'q' parameter performs a full-text search over all indexed text fields.
 * - We select only the columns we need to keep payloads small.
 */

const SELECTED_COLUMNS = [
  API_FIELDS.NAME,
  API_FIELDS.CATEGORY_CODE,
  API_FIELDS.UNIT,
  API_FIELDS.TYPE_POSTE,
  API_FIELDS.NOM_POSTE,
  API_FIELDS.TOTAL,
  API_FIELDS.CO2F,
].join(',');

export interface SearchLinesParams {
  /** Full-text search query (French keywords) */
  q: string;
  /** Max number of results to return (default 20, max 100) */
  size?: number;
}

/**
 * Searches the Base Carbone dataset for emission factor lines matching the query.
 * Returns raw API results — caller is responsible for mapping and scoring.
 * Throws on network error so callers can catch and fall back to local factors.
 */
export async function searchLines(params: SearchLinesParams): Promise<BaseCarboneLinesResponse> {
  const url = new URL(`${env.baseCarboneApiUrl}/lines`);
  url.searchParams.set('q', params.q);
  url.searchParams.set('size', String(params.size ?? 20));
  url.searchParams.set('select', SELECTED_COLUMNS);

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(5000), // 5 s hard timeout
  });

  if (!response.ok) {
    throw new Error(
      `Base Carbone API error: ${response.status} ${response.statusText} for query "${params.q}"`,
    );
  }

  const data = (await response.json()) as BaseCarboneLinesResponse;
  return data;
}
