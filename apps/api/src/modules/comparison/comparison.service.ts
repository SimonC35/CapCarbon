import * as siteRepository from '../site/site.repository.js';
import * as historyRepository from '../history/history.repository.js';
import { AppError } from '../../shared/errors/AppError.js';
import type {
  ComparisonResponseDto,
  ComparisonSiteDto,
  ComparisonSummary,
} from './comparison.types.js';

/**
 * Builds a comparison object for a list of site IDs.
 *
 * Business rules:
 * - All sites must belong to the requesting user (enforced by repository query).
 * - Requires at least 2 sites.
 * - Uses each site's latest calculation. Sites with no calculation history are excluded
 *   from the comparison and flagged in the error response.
 * - Comparison is computed dynamically — never persisted.
 */
export async function compareSites(
  siteIds: string[],
  userId: string,
): Promise<ComparisonResponseDto> {
  if (siteIds.length < 2) {
    throw AppError.validationError('At least 2 site IDs are required for comparison.');
  }

  if (siteIds.length > 10) {
    throw AppError.validationError('A maximum of 10 sites can be compared at once.');
  }

  // Deduplicate
  const uniqueIds = [...new Set(siteIds)];

  // Load all sites in parallel — repository enforces userId ownership
  const siteResults = await Promise.all(
    uniqueIds.map(async (id) => {
      const site = await siteRepository.findSiteById(id, userId);
      if (!site) throw AppError.notFound('Site', id);
      return site;
    }),
  );

  // Load latest calculation for each site
  const comparisonSites: ComparisonSiteDto[] = [];

  for (const site of siteResults) {
    const latest = await historyRepository.getLatestForSite(site.id);
    if (!latest) {
      // Skip sites that have never been calculated
      continue;
    }

    comparisonSites.push({
      id: site.id,
      name: site.name,
      areaSqm: site.areaSqm,
      employeeCount: site.employeeCount,
      totalCo2Kg: latest.totalCo2Kg,
      constructionCo2Kg: latest.constructionCo2Kg,
      operationCo2Kg: latest.operationCo2Kg,
      co2PerSqm: latest.co2PerSqm,
      co2PerEmployee: latest.co2PerEmployee,
      factorSource: latest.factorSource ?? null,  // factorSource is Palier 3 optional field
      calculatedAt: latest.createdAt,
    });
  }

  if (comparisonSites.length < 2) {
    throw AppError.validationError(
      'At least 2 of the selected sites must have a calculation result. ' +
        'Please run a calculation on the sites before comparing.',
    );
  }

  const summary = computeSummary(comparisonSites);

  return { sites: comparisonSites, summary };
}

function computeSummary(sites: ComparisonSiteDto[]): ComparisonSummary {
  const sorted = [...sites].sort((a, b) => b.totalCo2Kg - a.totalCo2Kg);
  // sites.length >= 2 is guaranteed by the caller — safe to non-null assert
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const highestEmitterId = sorted[0]!.id;

  const sitesWithSqm = sites.filter((s) => s.co2PerSqm !== null);
  let bestNormalizedId: string | null = null;
  if (sitesWithSqm.length > 0) {
    bestNormalizedId = sitesWithSqm.reduce((best, s) =>
      (s.co2PerSqm as number) < (best.co2PerSqm as number) ? s : best,
    ).id;
  }

  const avgTotalCo2Kg = sites.reduce((sum, s) => sum + s.totalCo2Kg, 0) / sites.length;

  const sqmValues = sites.map((s) => s.co2PerSqm).filter((v): v is number => v !== null);
  const avgCo2PerSqm =
    sqmValues.length === sites.length
      ? sqmValues.reduce((a, b) => a + b, 0) / sqmValues.length
      : null;

  return {
    highestEmitterId,
    bestNormalizedId,
    avgTotalCo2Kg: Math.round(avgTotalCo2Kg * 100) / 100,
    avgCo2PerSqm: avgCo2PerSqm !== null ? Math.round(avgCo2PerSqm * 100) / 100 : null,
  };
}
