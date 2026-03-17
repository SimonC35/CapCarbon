import type { CalculationHistory, Prisma } from '@prisma/client';
import type { CalculationResultDto } from '@carbonsite/types';
import { prisma } from '../../shared/prisma/client.js';
import type { CalculationBreakdown } from '../calculation/calculation.types.js';

function toDto(record: CalculationHistory): CalculationResultDto {
  return {
    id: record.id,
    siteId: record.siteId,
    constructionCo2Kg: record.constructionCo2Kg,
    operationCo2Kg: record.operationCo2Kg,
    totalCo2Kg: record.totalCo2Kg,
    co2PerSqm: record.co2PerSqm,
    co2PerEmployee: record.co2PerEmployee,
    calculationVersion: record.calculationVersion,
    // Palier 3 fields — optional, null on pre-Palier 3 records
    ...(record.factorSource !== null ? { factorSource: record.factorSource } : {}),
    createdAt: record.createdAt.toISOString(),
  };
}

export async function saveCalculationResult(
  siteId: string,
  breakdown: CalculationBreakdown,
): Promise<CalculationResultDto> {
  // Build the JSON snapshot input only when present — avoids Prisma JSON type issues
  const snapshotInput: Prisma.InputJsonValue | undefined =
    breakdown.externalFactorSnapshot !== undefined
      ? (breakdown.externalFactorSnapshot as Prisma.InputJsonValue)
      : undefined;

  const record = await prisma.calculationHistory.create({
    data: {
      siteId,
      constructionCo2Kg: breakdown.constructionCo2Kg,
      operationCo2Kg: breakdown.operationCo2Kg,
      totalCo2Kg: breakdown.totalCo2Kg,
      co2PerSqm: breakdown.co2PerSqm,
      co2PerEmployee: breakdown.co2PerEmployee,
      calculationVersion: breakdown.calculationVersion,
      factorSource: breakdown.factorSource ?? null,
      ...(snapshotInput !== undefined ? { externalFactorSnapshot: snapshotInput } : {}),
    },
  });
  return toDto(record);
}

export async function getHistoryForSite(siteId: string): Promise<CalculationResultDto[]> {
  const records = await prisma.calculationHistory.findMany({
    where: { siteId },
    orderBy: { createdAt: 'desc' },
  });
  return records.map(toDto);
}

export async function getLatestForSite(siteId: string): Promise<CalculationResultDto | null> {
  const record = await prisma.calculationHistory.findFirst({
    where: { siteId },
    orderBy: { createdAt: 'desc' },
  });
  return record ? toDto(record) : null;
}
