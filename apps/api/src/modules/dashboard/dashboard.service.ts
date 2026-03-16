import type { DashboardSummaryDto, DashboardSiteItemDto, DashboardKpiDto } from '@carbonsite/types';
import { prisma } from '../../shared/prisma/client.js';

export async function getDashboardSummary(userId: string): Promise<DashboardSummaryDto> {
  // Fetch all user's sites with their latest calculation
  const sites = await prisma.site.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: {
      calculationHistory: {
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
  });

  const siteItems: DashboardSiteItemDto[] = sites.map((site) => {
    const latest = site.calculationHistory[0] ?? null;
    return {
      id: site.id,
      name: site.name,
      areaSqm: site.areaSqm,
      employeeCount: site.employeeCount,
      latestTotalCo2Kg: latest?.totalCo2Kg ?? null,
      latestConstructionCo2Kg: latest?.constructionCo2Kg ?? null,
      latestOperationCo2Kg: latest?.operationCo2Kg ?? null,
      createdAt: site.createdAt.toISOString(),
    };
  });

  // Compute KPIs from latest calculations only
  const sitesWithCalc = siteItems.filter((s) => s.latestTotalCo2Kg !== null);

  const totalCo2Kg = sitesWithCalc.reduce((sum, s) => sum + (s.latestTotalCo2Kg ?? 0), 0);
  const constructionCo2Kg = sitesWithCalc.reduce(
    (sum, s) => sum + (s.latestConstructionCo2Kg ?? 0),
    0,
  );
  const operationCo2Kg = sitesWithCalc.reduce(
    (sum, s) => sum + (s.latestOperationCo2Kg ?? 0),
    0,
  );

  const sqmSites = sitesWithCalc.filter((s) => s.areaSqm > 0);
  const avgCo2PerSqm =
    sqmSites.length > 0
      ? sqmSites.reduce((sum, s) => sum + (s.latestTotalCo2Kg ?? 0) / s.areaSqm, 0) /
        sqmSites.length
      : null;

  const empSites = sitesWithCalc.filter((s) => s.employeeCount > 0);
  const avgCo2PerEmployee =
    empSites.length > 0
      ? empSites.reduce((sum, s) => sum + (s.latestTotalCo2Kg ?? 0) / s.employeeCount, 0) /
        empSites.length
      : null;

  const kpi: DashboardKpiDto = {
    totalSites: sites.length,
    totalCo2Kg,
    constructionCo2Kg,
    operationCo2Kg,
    avgCo2PerSqm,
    avgCo2PerEmployee,
  };

  // Top 5 sites by CO2 (descending)
  const topSites = [...siteItems]
    .filter((s) => s.latestTotalCo2Kg !== null)
    .sort((a, b) => (b.latestTotalCo2Kg ?? 0) - (a.latestTotalCo2Kg ?? 0))
    .slice(0, 5);

  // 5 most recently created sites
  const recentSites = siteItems.slice(0, 5);

  return { kpi, topSites, recentSites };
}
