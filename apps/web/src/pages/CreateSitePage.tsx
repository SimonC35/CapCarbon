import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { CreateSiteDto, MaterialType, EnergyUnit, MaterialQuantityUnit } from '@carbonsite/types';
import { apiClient, ApiError } from '../lib/api-client.ts';
import { Button, Input, Select, Card, ErrorMessage } from '../components/ui/index.tsx';

interface MaterialRow {
  materialType: MaterialType;
  quantity: string;
  quantityUnit: MaterialQuantityUnit;
}

const MATERIAL_OPTIONS: { value: MaterialType; label: string }[] = [
  { value: 'concrete', label: 'Concrete' },
  { value: 'steel', label: 'Steel' },
  { value: 'wood', label: 'Wood' },
  { value: 'glass', label: 'Glass' },
  { value: 'aluminum', label: 'Aluminum' },
  { value: 'brick', label: 'Brick' },
  { value: 'insulation', label: 'Insulation' },
  { value: 'other', label: 'Other' },
];

const UNIT_OPTIONS: { value: MaterialQuantityUnit; label: string }[] = [
  { value: 'kg', label: 'kg' },
  { value: 't', label: 'tonnes' },
  { value: 'm3', label: 'm³' },
  { value: 'm2', label: 'm²' },
];

const ENERGY_UNIT_OPTIONS: { value: EnergyUnit; label: string }[] = [
  { value: 'kWh', label: 'kWh' },
  { value: 'MWh', label: 'MWh' },
  { value: 'GJ', label: 'GJ' },
  { value: 'MJ', label: 'MJ' },
];

function defaultMaterial(): MaterialRow {
  return { materialType: 'concrete', quantity: '', quantityUnit: 'kg' };
}

export function CreateSitePage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [areaSqm, setAreaSqm] = useState('');
  const [parkingSpaces, setParkingSpaces] = useState('0');
  const [annualEnergyConsumption, setAnnualEnergyConsumption] = useState('');
  const [energyUnit, setEnergyUnit] = useState<EnergyUnit>('kWh');
  const [employeeCount, setEmployeeCount] = useState('');
  const [materials, setMaterials] = useState<MaterialRow[]>([defaultMaterial()]);

  // Field-level errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!name.trim()) next['name'] = 'Site name is required.';
    if (!areaSqm || parseFloat(areaSqm) <= 0) next['areaSqm'] = 'Area must be a positive number.';
    if (!annualEnergyConsumption || parseFloat(annualEnergyConsumption) < 0)
      next['annualEnergyConsumption'] = 'Energy consumption is required.';
    if (!employeeCount || parseInt(employeeCount, 10) < 0)
      next['employeeCount'] = 'Employee count is required.';
    materials.forEach((m, i) => {
      if (!m.quantity || parseFloat(m.quantity) <= 0)
        next[`material_${i}_quantity`] = 'Enter a positive quantity.';
    });
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    setIsSubmitting(true);
    setSubmitError(null);

    const dto: CreateSiteDto = {
      name: name.trim(),
      description: description.trim() || undefined,
      areaSqm: parseFloat(areaSqm),
      parkingSpaces: parseInt(parkingSpaces, 10),
      annualEnergyConsumption: parseFloat(annualEnergyConsumption),
      energyUnit,
      employeeCount: parseInt(employeeCount, 10),
      materials: materials.map((m) => ({
        materialType: m.materialType,
        quantity: parseFloat(m.quantity),
        quantityUnit: m.quantityUnit,
      })),
    };

    try {
      const result = await apiClient.sites.create(dto);
      navigate(`/sites/${result.site.id}`);
    } catch (err) {
      setSubmitError(
        err instanceof ApiError ? err.message : 'Something went wrong. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function addMaterial() {
    setMaterials((prev) => [...prev, defaultMaterial()]);
  }

  function removeMaterial(index: number) {
    setMaterials((prev) => prev.filter((_, i) => i !== index));
  }

  function updateMaterial(index: number, patch: Partial<MaterialRow>) {
    setMaterials((prev) => prev.map((m, i) => (i === index ? { ...m, ...patch } : m)));
  }

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      <div>
        <h1 className="font-display font-bold text-3xl">New Site</h1>
        <p className="text-ink/60 font-body text-sm mt-1">
          Fill in your site details to get a CO₂ estimate.
        </p>
      </div>

      {submitError && <ErrorMessage message={submitError} />}

      {/* Basic info */}
      <Card>
        <h2 className="font-display font-bold text-base mb-4">Basic info</h2>
        <div className="flex flex-col gap-4">
          <Input
            label="Site name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors['name']}
            placeholder="e.g. HQ Building Paris 8e"
          />
          <Input
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional — office, warehouse, factory…"
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Total area"
              required
              type="number"
              min="0"
              value={areaSqm}
              onChange={(e) => setAreaSqm(e.target.value)}
              error={errors['areaSqm']}
              placeholder="m²"
            />
            <Input
              label="Parking spaces"
              type="number"
              min="0"
              value={parkingSpaces}
              onChange={(e) => setParkingSpaces(e.target.value)}
              placeholder="0"
            />
          </div>
        </div>
      </Card>

      {/* Energy */}
      <Card>
        <h2 className="font-display font-bold text-base mb-4">⚡ Energy</h2>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Annual consumption"
            required
            type="number"
            min="0"
            value={annualEnergyConsumption}
            onChange={(e) => setAnnualEnergyConsumption(e.target.value)}
            error={errors['annualEnergyConsumption']}
            placeholder="0"
          />
          <Select
            label="Unit"
            options={ENERGY_UNIT_OPTIONS}
            value={energyUnit}
            onChange={(e) => setEnergyUnit(e.target.value as EnergyUnit)}
          />
        </div>
      </Card>

      {/* People */}
      <Card>
        <h2 className="font-display font-bold text-base mb-4">👥 People</h2>
        <Input
          label="Employee count"
          required
          type="number"
          min="0"
          value={employeeCount}
          onChange={(e) => setEmployeeCount(e.target.value)}
          error={errors['employeeCount']}
          placeholder="0"
        />
      </Card>

      {/* Materials */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-base">🧱 Materials</h2>
          <button
            onClick={addMaterial}
            className="font-display font-bold text-xs bg-capgemini-vibrant text-chalk border-2 border-ink px-2 py-1 shadow-brutal-vibrant active:shadow-none active:translate-x-0.5 active:translate-y-0.5 transition-all"
          >
            + Add
          </button>
        </div>
        <div className="flex flex-col gap-4">
          {materials.map((mat, index) => (
            <div key={index} className="border-2 border-ink p-3 flex flex-col gap-3 relative">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold bg-ink text-chalk px-1.5 py-0.5">
                  #{index + 1}
                </span>
                {materials.length > 1 && (
                  <button
                    onClick={() => removeMaterial(index)}
                    className="text-xs font-display font-bold text-capgemini-blue hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
              <Select
                label="Material type"
                options={MATERIAL_OPTIONS}
                value={mat.materialType}
                onChange={(e) =>
                  updateMaterial(index, { materialType: e.target.value as MaterialType })
                }
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Quantity"
                  type="number"
                  min="0"
                  value={mat.quantity}
                  onChange={(e) => updateMaterial(index, { quantity: e.target.value })}
                  error={errors[`material_${index}_quantity`]}
                  placeholder="0"
                />
                <Select
                  label="Unit"
                  options={UNIT_OPTIONS}
                  value={mat.quantityUnit}
                  onChange={(e) =>
                    updateMaterial(index, { quantityUnit: e.target.value as MaterialQuantityUnit })
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Submit */}
      <div className="sticky bottom-16 sm:bottom-0 pb-4">
        <Button
          variant="capgemini-vibrant"
          className="w-full text-base py-4 shadow-brutal-lg"
          isLoading={isSubmitting}
          onClick={() => void handleSubmit()}
        >
          Calculate carbon footprint →
        </Button>
      </div>
    </div>
  );
}
