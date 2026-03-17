import type { SiteDto, SiteListItemDto, CalculationResultDto } from '@carbonsite/types';
import * as siteRepository from './site.repository.js';
import {
  calculateSiteFootprint,
  calculateSiteFootprintEnriched,
} from '../calculation/calculation.service.js';
import * as historyRepository from '../history/history.repository.js';
import { resolveAllFactorsForSite } from '../base-carbone/base-carbone.service.js';
import { AppError } from '../../shared/errors/AppError.js';
import type { CreateSiteInput, UpdateSiteInput } from './site.schema.js';

// ─── Helpers ───────────────────────────────────────────────────────────────

/**
 * Resolves Base Carbone factors and runs the enriched calculation.
 * Falls back to the synchronous local calculation if resolution fails globally.
 */
async function runCalculation(site: SiteDto): Promise<CalculationResultDto> {
  const materialTypes = site.materials.map((m) => m.materialType);

  try {
    const { snapshot, overallSource } = await resolveAllFactorsForSite(
      materialTypes,
      site.energyUnit,
    );

    const { breakdown } = calculateSiteFootprintEnriched(
      {
        areaSqm: site.areaSqm,
        parkingSpaces: site.parkingSpaces,
        annualEnergyConsumption: site.annualEnergyConsumption,
        energyUnit: site.energyUnit,
        employeeCount: site.employeeCount,
        materials: site.materials,
      },
      snapshot,
      overallSource,
    );

    return historyRepository.saveCalculationResult(site.id, breakdown);
  } catch (err) {
    // Unexpected failure in the enriched path — fallback to local sync calculation
    console.warn('[SiteService] Enriched calculation failed, using local fallback:', err);
    const breakdown = calculateSiteFootprint({
      areaSqm: site.areaSqm,
      parkingSpaces: site.parkingSpaces,
      annualEnergyConsumption: site.annualEnergyConsumption,
      energyUnit: site.energyUnit,
      employeeCount: site.employeeCount,
      materials: site.materials,
    });
    return historyRepository.saveCalculationResult(site.id, breakdown);
  }
}

// ─── Service functions ─────────────────────────────────────────────────────

export async function createSiteWithCalculation(
  input: CreateSiteInput,
  userId: string,
): Promise<{ site: SiteDto; calculation: CalculationResultDto }> {
  const site = await siteRepository.createSite(input, userId);
  const calculation = await runCalculation(site);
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
  return runCalculation(site);
}

export async function updateSiteAndRecalculate(
  id: string,
  input: UpdateSiteInput,
  userId: string,
): Promise<{ site: SiteDto; calculation: CalculationResultDto }> {
  const existing = await siteRepository.findSiteById(id, userId);
  if (!existing) throw AppError.notFound('Site', id);

  const site = await siteRepository.updateSite(id, input);
  const calculation = await runCalculation(site);

  return { site, calculation };
}

export async function removeSite(id: string, userId: string): Promise<void> {
  const existing = await siteRepository.findSiteById(id, userId);
  if (!existing) throw AppError.notFound('Site', id);
  await siteRepository.deleteSite(id);
}
