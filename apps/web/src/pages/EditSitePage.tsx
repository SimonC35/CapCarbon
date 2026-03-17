import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { UpdateSiteDto, MaterialType, EnergyUnit, MaterialQuantityUnit } from '@carbonsite/types';
import { apiClient, ApiError } from '../lib/api-client.ts';
import { useSiteDetail } from '../hooks/useSiteDetail.ts';
import { Button, Input, Select, Card, ErrorMessage, Spinner } from '../components/ui/index.tsx';

interface MaterialRow {
  materialType: MaterialType;
  quantity: string;
  quantityUnit: MaterialQuantityUnit;
}

const MATERIAL_OPTIONS: { value: MaterialType; label: string }[] = [
  { value: 'concrete', label: 'Béton' },
  { value: 'steel', label: 'Acier' },
  { value: 'wood', label: 'Bois' },
  { value: 'glass', label: 'Verre' },
  { value: 'aluminum', label: 'Aluminium' },
  { value: 'brick', label: 'Brique' },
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

export function EditSitePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { site, isLoading, error } = useSiteDetail(id ?? '');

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
  const [materials, setMaterials] = useState<MaterialRow[]>([]);

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Pre-fill form when site loads
  useEffect(() => {
    if (!site) return;
    setName(site.name);
    setDescription(site.description ?? '');
    setAreaSqm(site.areaSqm.toString());
    setParkingSpaces(site.parkingSpaces.toString());
    setAnnualEnergyConsumption(site.annualEnergyConsumption.toString());
    setEnergyUnit(site.energyUnit);
    setEmployeeCount(site.employeeCount.toString());
    setMaterials(
      site.materials.map((m) => ({
        materialType: m.materialType as MaterialType,
        quantity: m.quantity.toString(),
        quantityUnit: m.quantityUnit,
      })),
    );
  }, [site]);

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!name.trim()) next['name'] = 'Le nom du site est requis.';
    if (!areaSqm || parseFloat(areaSqm) <= 0) next['areaSqm'] = 'La surface doit être un nombre positif.';
    if (!annualEnergyConsumption || parseFloat(annualEnergyConsumption) < 0)
      next['annualEnergyConsumption'] = 'La consommation énergétique est requise.';
    if (!employeeCount || parseInt(employeeCount, 10) < 0)
      next['employeeCount'] = "Le nombre d'employés est requis.";
    materials.forEach((m, i) => {
      if (!m.quantity || parseFloat(m.quantity) <= 0)
        next[`material_${i}_quantity`] = 'Saisissez une quantité positive.';
    });
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit() {
    if (!id || !validate()) return;
    setIsSubmitting(true);
    setSubmitError(null);

    const trimmedDescription = description.trim();
    const dto: UpdateSiteDto = {
      name: name.trim(),
      ...(trimmedDescription ? { description: trimmedDescription } : {}),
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
      await apiClient.sites.update(id, dto);
      navigate(`/sites/${id}`);
    } catch (err) {
      setSubmitError(
        err instanceof ApiError ? err.message : 'Une erreur est survenue. Veuillez réessayer.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function addMaterial() {
    setMaterials((prev) => [...prev, { materialType: 'concrete', quantity: '', quantityUnit: 'kg' }]);
  }

  function removeMaterial(index: number) {
    setMaterials((prev) => prev.filter((_, i) => i !== index));
  }

  function updateMaterial(index: number, patch: Partial<MaterialRow>) {
    setMaterials((prev) => prev.map((m, i) => (i === index ? { ...m, ...patch } : m)));
  }

  if (isLoading) return <Spinner label="Chargement du site…" />;
  if (error) return <ErrorMessage message={error} />;
  if (!site) return <ErrorMessage message="Site introuvable." />;

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      <div>
        <button
          onClick={() => navigate(`/sites/${id ?? ''}`)}
          className="text-xs font-display font-bold text-ink/50 hover:text-ink transition-colors w-fit mb-2"
        >
          ← Retour au site
        </button>
        <h1 className="font-display font-bold text-3xl">Modifier le site</h1>
        <p className="text-ink/60 font-body text-sm mt-1">
          Les modifications déclencheront un nouveau calcul d'empreinte CO₂.
        </p>
      </div>

      {submitError && <ErrorMessage message={submitError} />}

      {/* Basic info */}
      <Card>
        <h2 className="font-display font-bold text-base mb-4">Informations générales</h2>
        <div className="flex flex-col gap-4">
          <Input
            label="Nom du site"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors['name']}
            placeholder="ex. Siège social Paris 8e"
          />
          <Input
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optionnel — bureau, entrepôt, usine…"
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Surface totale"
              required
              type="number"
              min="0"
              value={areaSqm}
              onChange={(e) => setAreaSqm(e.target.value)}
              error={errors['areaSqm']}
              placeholder="m²"
            />
            <Input
              label="Places de parking"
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
        <h2 className="font-display font-bold text-base mb-4">⚡ Énergie</h2>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Consommation annuelle"
            required
            type="number"
            min="0"
            value={annualEnergyConsumption}
            onChange={(e) => setAnnualEnergyConsumption(e.target.value)}
            error={errors['annualEnergyConsumption']}
            placeholder="0"
          />
          <Select
            label="Unité"
            options={ENERGY_UNIT_OPTIONS}
            value={energyUnit}
            onChange={(e) => setEnergyUnit(e.target.value as EnergyUnit)}
          />
        </div>
      </Card>

      {/* People */}
      <Card>
        <h2 className="font-display font-bold text-base mb-4">👥 Effectifs</h2>
        <Input
          label="Nombre d'employés"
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
          <h2 className="font-display font-bold text-base">🧱 Matériaux</h2>
          <button
            onClick={addMaterial}
            className="font-display font-bold text-xs bg-capgemini-vibrant text-chalk border-2 border-ink px-2 py-1 shadow-brutal-vibrant active:shadow-none active:translate-x-0.5 active:translate-y-0.5 transition-all"
          >
            + Ajouter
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
                    Supprimer
                  </button>
                )}
              </div>
              <Select
                label="Type de matériau"
                options={MATERIAL_OPTIONS}
                value={mat.materialType}
                onChange={(e) =>
                  updateMaterial(index, { materialType: e.target.value as MaterialType })
                }
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Quantité"
                  type="number"
                  min="0"
                  value={mat.quantity}
                  onChange={(e) => updateMaterial(index, { quantity: e.target.value })}
                  error={errors[`material_${index}_quantity`]}
                  placeholder="0"
                />
                <Select
                  label="Unité"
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
          Enregistrer et recalculer →
        </Button>
      </div>
    </div>
  );
}
