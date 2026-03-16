import type { Site, SiteMaterial } from '@prisma/client';
import type { SiteDto, SiteMaterialDto } from '@carbonsite/types';
import { prisma } from '../../shared/prisma/client.js';
import type { CreateSiteInput, UpdateSiteInput } from './site.schema.js';

type SiteWithMaterials = Site & { materials: SiteMaterial[] };

function materialToDto(material: SiteMaterial): SiteMaterialDto {
  return {
    id: material.id,
    materialType: material.materialType,
    quantity: material.quantity,
    quantityUnit: material.quantityUnit,
    createdAt: material.createdAt.toISOString(),
  };
}

function siteToDto(site: SiteWithMaterials): SiteDto {
  return {
    id: site.id,
    name: site.name,
    description: site.description,
    areaSqm: site.areaSqm,
    parkingSpaces: site.parkingSpaces,
    annualEnergyConsumption: site.annualEnergyConsumption,
    energyUnit: site.energyUnit,
    employeeCount: site.employeeCount,
    materials: site.materials.map(materialToDto),
    createdAt: site.createdAt.toISOString(),
    updatedAt: site.updatedAt.toISOString(),
  };
}

export async function createSite(input: CreateSiteInput, userId: string): Promise<SiteDto> {
  const site = await prisma.site.create({
    data: {
      name: input.name,
      description: input.description ?? null,
      areaSqm: input.areaSqm,
      parkingSpaces: input.parkingSpaces,
      annualEnergyConsumption: input.annualEnergyConsumption,
      energyUnit: input.energyUnit,
      employeeCount: input.employeeCount,
      userId,
      materials: {
        create: input.materials.map((m) => ({
          materialType: m.materialType,
          quantity: m.quantity,
          quantityUnit: m.quantityUnit,
        })),
      },
    },
    include: { materials: true },
  });
  return siteToDto(site);
}

export async function findAllSites(userId: string): Promise<SiteWithMaterials[]> {
  return prisma.site.findMany({
    where: { userId },
    include: { materials: true },
    orderBy: { createdAt: 'desc' },
  });
}

export async function findSiteById(id: string, userId: string): Promise<SiteDto | null> {
  const site = await prisma.site.findFirst({
    where: { id, userId },
    include: { materials: true },
  });
  return site ? siteToDto(site) : null;
}

export async function updateSite(id: string, input: UpdateSiteInput): Promise<SiteDto> {
  // If materials are provided, replace them entirely
  const site = await prisma.$transaction(async (tx) => {
    if (input.materials !== undefined) {
      await tx.siteMaterial.deleteMany({ where: { siteId: id } });
    }

    return tx.site.update({
      where: { id },
      data: {
        ...(input.name !== undefined && { name: input.name }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.areaSqm !== undefined && { areaSqm: input.areaSqm }),
        ...(input.parkingSpaces !== undefined && { parkingSpaces: input.parkingSpaces }),
        ...(input.annualEnergyConsumption !== undefined && {
          annualEnergyConsumption: input.annualEnergyConsumption,
        }),
        ...(input.energyUnit !== undefined && { energyUnit: input.energyUnit }),
        ...(input.employeeCount !== undefined && { employeeCount: input.employeeCount }),
        ...(input.materials !== undefined && {
          materials: {
            create: input.materials.map((m) => ({
              materialType: m.materialType,
              quantity: m.quantity,
              quantityUnit: m.quantityUnit,
            })),
          },
        }),
      },
      include: { materials: true },
    });
  });

  return siteToDto(site);
}

export async function deleteSite(id: string): Promise<void> {
  await prisma.site.delete({ where: { id } });
}
