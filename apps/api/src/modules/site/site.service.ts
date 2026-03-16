import type { SiteDto, SiteListItemDto, CalculationResultDto } from '@carbonsite/types';
import * as siteRepository from './site.repository.js';
import { calculateSiteFootprint } from '../calculation/calculation.service.js';
import * as historyRepository from '../history/history.repository.js';
import { AppError } from '../../shared/errors/AppError.js';
import type { CreateSiteInput, UpdateSiteInput } from './site.schema.js';

export async function createSiteWithCalculation(
  input: CreateSiteInput,
  userId: string,
): Promise<{ site: SiteDto; calculation: CalculationResultDto }> {
  const site = await siteRepository.createSite(input, userId);

  const breakdown = calculateSiteFootprint({
    areaSqm: site.areaSqm,
    parkingSpaces: site.parkingSpaces,
    annualEnergyConsumption: site.annualEnergyConsumption,
    energyUnit: site.energyUnit,
    employeeCount: site.employeeCount,
    materials: site.materials,
  });

  const calculation = await historyRepository.saveCalculationResult(site.id, breakdown);

  return { site, calculation };
}

export async function listSites(userId: string): Promise<SiteListItemDto[]> {
  const sites = await siteRepository.findAllSites(userId);

  const listItems = await Promise.all(
    sites.map(async (site) => {
      const latestCalculation = await historyRepository.getLatestForSite(site.id);
      return {
        id: site.id,
        name: site.name,
        description: site.description,
        areaSqm: site.areaSqm,
        employeeCount: site.employeeCount,
        createdAt: site.createdAt.toISOString(),
        updatedAt: site.updatedAt.toISOString(),
        latestCalculation,
      } satisfies SiteListItemDto;
    }),
  );

  return listItems;
}

export async function getSiteDetail(
  id: string,
  userId: string,
): Promise<{
  site: SiteDto;
  latestCalculation: CalculationResultDto | null;
  history: CalculationResultDto[];
}> {
  const site = await siteRepository.findSiteById(id, userId);
  if (!site) throw AppError.notFound('Site', id);

  const [latestCalculation, history] = await Promise.all([
    historyRepository.getLatestForSite(id),
    historyRepository.getHistoryForSite(id),
  ]);

  return { site, latestCalculation, history };
}

export async function recalculateSite(
  id: string,
  userId: string,
): Promise<CalculationResultDto> {
  const site = await siteRepository.findSiteById(id, userId);
  if (!site) throw AppError.notFound('Site', id);

  const breakdown = calculateSiteFootprint({
    areaSqm: site.areaSqm,
    parkingSpaces: site.parkingSpaces,
    annualEnergyConsumption: site.annualEnergyConsumption,
    energyUnit: site.energyUnit,
    employeeCount: site.employeeCount,
    materials: site.materials,
  });

  return historyRepository.saveCalculationResult(id, breakdown);
}

export async function updateSiteAndRecalculate(
  id: string,
  input: UpdateSiteInput,
  userId: string,
): Promise<{ site: SiteDto; calculation: CalculationResultDto }> {
  const existing = await siteRepository.findSiteById(id, userId);
  if (!existing) throw AppError.notFound('Site', id);

  const site = await siteRepository.updateSite(id, input);

  const breakdown = calculateSiteFootprint({
    areaSqm: site.areaSqm,
    parkingSpaces: site.parkingSpaces,
    annualEnergyConsumption: site.annualEnergyConsumption,
    energyUnit: site.energyUnit,
    employeeCount: site.employeeCount,
    materials: site.materials,
  });

  const calculation = await historyRepository.saveCalculationResult(site.id, breakdown);

  return { site, calculation };
}

export async function removeSite(id: string, userId: string): Promise<void> {
  const existing = await siteRepository.findSiteById(id, userId);
  if (!existing) throw AppError.notFound('Site', id);
  await siteRepository.deleteSite(id);
}
