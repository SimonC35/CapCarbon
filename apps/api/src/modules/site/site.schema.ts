import { z } from 'zod';

const materialSchema = z.object({
  materialType: z.enum([
    'concrete', 'steel', 'wood', 'glass', 'aluminum', 'brick', 'insulation', 'other',
  ]),
  quantity: z.number().positive({ message: 'Quantity must be a positive number.' }),
  quantityUnit: z.enum(['kg', 't', 'm3', 'm2']),
});

export const createSiteSchema = z.object({
  name: z.string().min(1, 'Name is required.').max(200, 'Name must be 200 characters or less.'),
  description: z.string().max(1000).optional(),
  areaSqm: z.number().positive({ message: 'Area must be a positive number.' }),
  parkingSpaces: z.number().int().min(0, 'Parking spaces cannot be negative.'),
  annualEnergyConsumption: z
    .number()
    .nonnegative({ message: 'Annual energy consumption cannot be negative.' }),
  energyUnit: z.enum(['kWh', 'MWh', 'GJ', 'MJ']),
  employeeCount: z.number().int().min(0, 'Employee count cannot be negative.'),
  materials: z
    .array(materialSchema)
    .min(1, 'At least one material is required.'),
});

export const updateSiteSchema = createSiteSchema.partial();

export type CreateSiteInput = z.infer<typeof createSiteSchema>;
export type UpdateSiteInput = z.infer<typeof updateSiteSchema>;
