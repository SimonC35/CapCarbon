import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSiteDetail } from '../hooks/useSiteDetail.ts';
import {
  Spinner,
  ErrorMessage,
  MetricCard,
  Card,
  Badge,
  Button,
} from '../components/ui/index.tsx';
import { HistoryLineChart } from '../components/charts/HistoryLineChart';
import { EmissionsDonutChart } from '../components/charts/EmissionsDonutChart';
import { apiClient, ApiError, downloadSiteReportPdf } from '../lib/api-client.ts';
import { formatCo2, formatDate } from '../lib/format.ts';
import type { CalculationResultDto } from '@carbonsite/types';

export function SiteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { site, latestCalculation, history, isLoading, error, refetch } = useSiteDetail(id ?? '');
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [recalcError, setRecalcError] = useState<string | null>(null);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  async function handleDownloadPdf() {
    if (!id || !site) return;
    setIsDownloadingPdf(true);
    setPdfError(null);
    try {
      await downloadSiteReportPdf(id, site.name);
    } catch (err) {
      setPdfError(err instanceof ApiError ? err.message : 'Erreur lors de la génération du PDF.');
    } finally {
      setIsDownloadingPdf(false);
    }
  }

  async function handleDelete() {
    if (!id) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await apiClient.sites.delete(id);
      navigate('/sites');
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.message : 'Erreur lors de la suppression.');
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  }

  async function handleRecalculate() {
    if (!id) return;
    setIsRecalculating(true);
    setRecalcError(null);
    try {
      await apiClient.sites.recalculate(id);
      refetch();
    } catch (err) {
      setRecalcError(err instanceof ApiError ? err.message : 'Erreur lors du recalcul.');
    } finally {
      setIsRecalculating(false);
    }
  }

  if (isLoading) return <Spinner label="Chargement du site…" />;
  if (error) return <ErrorMessage message={error} />;
  if (!site) return <ErrorMessage message="Site introuvable." />;

  return (
    <>
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
            onClick={() => !isDeleting && setShowDeleteModal(false)}
          />
          <div className="relative z-10 bg-chalk border-3 border-ink shadow-brutal p-6 w-full max-w-sm mx-4 flex flex-col gap-4">
            <h2 className="font-display font-bold text-lg leading-tight">Supprimer le site ?</h2>
            <p className="font-body text-sm text-ink/70">
              Cette action est irréversible. Le site{' '}
              <span className="font-bold text-ink">{site.name}</span> et toutes ses données seront
              définitivement supprimés.
            </p>
            {deleteError && <ErrorMessage message={deleteError} />}
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={isDeleting}
                className="font-display font-bold text-sm border-2 border-ink px-4 py-2 bg-white hover:bg-ink hover:text-chalk transition-all disabled:opacity-60"
              >
                Annuler
              </button>
              <button
                onClick={() => void handleDelete()}
                disabled={isDeleting}
                className="font-display font-bold text-sm border-2 border-red-600 px-4 py-2 bg-red-600 text-white hover:bg-red-700 transition-all shadow-brutal active:shadow-none active:translate-x-0.5 active:translate-y-0.5 disabled:opacity-60"
              >
                {isDeleting ? '…' : 'Supprimer définitivement'}
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="flex flex-col gap-5 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <button
          onClick={() => navigate('/sites')}
          className="text-xs font-display font-bold text-ink/50 hover:text-ink transition-colors w-fit"
        >
          ← Tous les sites
        </button>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-display font-bold text-3xl leading-tight">{site.name}</h1>
            {site.description && (
              <p className="font-body text-sm text-ink/60 mt-1">{site.description}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Badge color="capgemini-light">v{latestCalculation?.calculationVersion ?? '—'}</Badge>
            <button
              onClick={() => navigate(`/sites/${id ?? ''}/edit`)}
              className="font-display font-bold text-xs border-2 border-ink px-2 py-1 bg-white hover:bg-ink hover:text-chalk transition-all shadow-brutal active:shadow-none active:translate-x-0.5 active:translate-y-0.5"
            >
              ✎ Modifier
            </button>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="font-display font-bold text-xs border-2 border-ink px-2 py-1 bg-white hover:bg-red-600 hover:text-white hover:border-red-600 transition-all shadow-brutal active:shadow-none active:translate-x-0.5 active:translate-y-0.5"
            >
              ✕ Supprimer
            </button>
          </div>
        </div>
      </div>

      {/* CO2 result */}
      {latestCalculation ? (
        <ResultSection calculation={latestCalculation} site={site} />
      ) : (
        <Card>
          <p className="font-body text-sm text-ink/60">Aucun calcul effectué.</p>
        </Card>
      )}

      {recalcError && <ErrorMessage message={recalcError} />}

      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          isLoading={isRecalculating}
          onClick={() => void handleRecalculate()}
        >
          ↻ Recalculer
        </Button>
        {latestCalculation && (
          <>
            <Link
              to={`/sites/${id ?? ''}/impact`}
              className="btn-secondary text-sm py-2 px-4 font-display font-bold border-3 border-ink bg-white hover:bg-ink hover:text-chalk transition-all inline-block"
            >
              ⊞ Zones d'impact
            </Link>
            <Button
              variant="secondary"
              isLoading={isDownloadingPdf}
              onClick={() => void handleDownloadPdf()}
            >
              ↓ Exporter PDF
            </Button>
          </>
        )}
      </div>

      {pdfError && <ErrorMessage message={pdfError} />}

      {/* Site inputs */}
      <Card>
        <h2 className="font-display font-bold text-base mb-4">Données du site</h2>
        <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
          {[
            ['Surface', `${site.areaSqm.toLocaleString()} m²`],
            ['Employés', site.employeeCount.toString()],
            ['Places de parking', site.parkingSpaces.toString()],
            ['Énergie / an', `${site.annualEnergyConsumption.toLocaleString()} ${site.energyUnit}`],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="font-body text-ink/50 text-xs uppercase tracking-wide">{label}</p>
              <p className="font-display font-bold">{value}</p>
            </div>
          ))}
        </div>

        {site.materials.length > 0 && (
          <div className="mt-4 border-t-2 border-ink/10 pt-4">
            <p className="font-display font-bold text-sm mb-2">Matériaux</p>
            <div className="flex flex-col gap-1">
              {site.materials.map((m) => (
                <div key={m.id} className="flex justify-between text-sm">
                  <span className="font-body text-ink/70 capitalize">{m.materialType}</span>
                  <span className="font-mono font-bold">
                    {m.quantity.toLocaleString()} {m.quantityUnit}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* CO2 trend chart */}
      <HistoryLineChart history={history} />

      {/* Calculation history */}
      {history.length > 1 && (
        <Card>
          <h2 className="font-display font-bold text-base mb-3">Historique des calculs</h2>
          <div className="flex flex-col divide-y-2 divide-ink/10">
            {history.map((entry, i) => (
              <div key={entry.id} className="py-2.5 flex items-center justify-between text-sm">
                <div>
                  <p className="font-body text-ink/50 text-xs">{formatDate(entry.createdAt)}</p>
                  <p className="font-mono text-xs text-ink/40">v{entry.calculationVersion}</p>
                  {entry.factorSource && (
                    <p className="text-xs text-ink/40 font-body">
                      {entry.factorSource === 'base_carbone_api'
                        ? 'ADEME Base Carbone'
                        : entry.factorSource === 'mixed'
                          ? 'ADEME + local'
                          : 'Référence locale'}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold">{formatCo2(entry.totalCo2Kg)}</span>
                  {i === 0 && <Badge color="capgemini-vibrant">Dernier</Badge>}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
    </>
  );
}

function ResultSection({
  calculation,
  site,
}: {
  calculation: CalculationResultDto;
  site: { areaSqm: number; employeeCount: number };
}) {
  return (
    <div className="flex flex-col gap-3">
      {/* Hero total */}
      <div className="card-capgemini p-5">
        <p className="font-body text-xs uppercase tracking-widest text-ink/60 mb-1">
          CO₂ total équivalent
        </p>
        <p className="font-display font-bold text-5xl leading-none">
          {formatCo2(calculation.totalCo2Kg)}
        </p>
        <div className="flex items-center justify-between mt-1">
          <p className="font-body text-sm text-ink/60">kg CO₂e</p>
          {(calculation.factorSource === 'base_carbone_api' || calculation.factorSource === 'mixed') && (
            <span className="font-body text-xs text-ink/40">✦ via api ademe</span>
          )}
        </div>
      </div>

      {/* Breakdown */}
      <div className="grid grid-cols-2 gap-3">
        <MetricCard
          label="Construction"
          value={formatCo2(calculation.constructionCo2Kg)}
          unit="kg CO₂e"
          accent="capgemini"
        />
        <MetricCard
          label="Exploitation"
          value={formatCo2(calculation.operationCo2Kg)}
          unit="kg CO₂e"
          accent="capgemini-light"
        />
        {calculation.co2PerSqm !== null && (
          <MetricCard
            label="Par m²"
            value={formatCo2(calculation.co2PerSqm)}
            unit="kg/m²"
            accent="capgemini-vibrant"
          />
        )}
        {calculation.co2PerEmployee !== null && (
          <MetricCard
            label="Par employé"
            value={formatCo2(calculation.co2PerEmployee)}
            unit="kg/pers."
            accent="capgemini-vibrant"
          />
        )}
      </div>

      {/* Visual bar breakdown */}
      <BreakdownBar
        construction={calculation.constructionCo2Kg}
        operation={calculation.operationCo2Kg}
        total={calculation.totalCo2Kg}
      />

      {/* Donut chart */}
      <div className="card p-4">
        <p className="font-display font-bold text-sm mb-1">Construction vs Exploitation</p>
        <EmissionsDonutChart
          constructionCo2Kg={calculation.constructionCo2Kg}
          operationCo2Kg={calculation.operationCo2Kg}
        />
      </div>
    </div>
  );
}

function BreakdownBar({
  construction,
  operation,
  total,
}: {
  construction: number;
  operation: number;
  total: number;
}) {
  const constructionPct = total > 0 ? (construction / total) * 100 : 50;
  const operationPct = 100 - constructionPct;

  return (
    <div className="card p-4 flex flex-col gap-2">
      <p className="font-display font-bold text-sm">Répartition</p>
      <div className="flex h-6 border-2 border-ink overflow-hidden">
        <div
          className="bg-capgemini-blue transition-all duration-500"
          style={{ width: `${constructionPct}%` }}
        />
        <div
          className="bg-capgemini-light transition-all duration-500"
          style={{ width: `${operationPct}%` }}
        />
      </div>
      <div className="flex gap-4 text-xs font-body">
        <span className="flex items-center gap-1">
          <span className="inline-block w-3 h-3 bg-capgemini-blue border border-ink" />
          Construction {constructionPct.toFixed(0)}%
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-3 h-3 bg-capgemini-light border border-ink" />
          Exploitation {operationPct.toFixed(0)}%
        </span>
      </div>
    </div>
  );
}