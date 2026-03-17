import * as siteRepository from '../site/site.repository.js';
import * as historyRepository from '../history/history.repository.js';
import { AppError } from '../../shared/errors/AppError.js';
import type { SiteReportData, ReportHistoryEntry } from './reporting.types.js';

/**
 * Assembles all data required to render a site PDF report.
 * Does NOT generate the PDF — that responsibility belongs to pdf.service.ts.
 */
export async function assembleSiteReport(
  siteId: string,
  userId: string,
  userName: string,
): Promise<SiteReportData> {
  const site = await siteRepository.findSiteById(siteId, userId);
  if (!site) throw AppError.notFound('Site', siteId);

  const [latestCalc, history] = await Promise.all([
    historyRepository.getLatestForSite(siteId),
    historyRepository.getHistoryForSite(siteId),
  ]);

  if (!latestCalc) {
    throw AppError.validationError(
      'This site has no calculation result yet. Run a calculation before exporting a report.',
    );
  }

  const historyEntries: ReportHistoryEntry[] = history
    .slice(0, 10) // cap at 10 most recent
    .map((h) => ({
      calculatedAt: h.createdAt,
      totalCo2Kg: h.totalCo2Kg,
      factorSource: h.factorSource ?? null,
    }));

  return {
    generatedAt: new Date().toISOString(),
    generatedBy: userName,
    site: {
      id: site.id,
      name: site.name,
      description: site.description,
      areaSqm: site.areaSqm,
      employeeCount: site.employeeCount,
      parkingSpaces: site.parkingSpaces,
      annualEnergyConsumption: site.annualEnergyConsumption,
      energyUnit: site.energyUnit,
    },
    kpis: {
      totalCo2Kg: latestCalc.totalCo2Kg,
      constructionCo2Kg: latestCalc.constructionCo2Kg,
      operationCo2Kg: latestCalc.operationCo2Kg,
      co2PerSqm: latestCalc.co2PerSqm,
      co2PerEmployee: latestCalc.co2PerEmployee,
      calculationVersion: latestCalc.calculationVersion,
      factorSource: latestCalc.factorSource ?? null,
      calculatedAt: latestCalc.createdAt,
    },
    materials: site.materials.map((m) => ({
      materialType: m.materialType,
      quantity: m.quantity,
      quantityUnit: m.quantityUnit,
    })),
    history: historyEntries,
  };
}
