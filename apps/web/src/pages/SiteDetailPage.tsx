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

  async function handleRecalculate() {
    if (!id) return;
    setIsRecalculating(true);
    setRecalcError(null);
    try {
      await apiClient.sites.recalculate(id);
      refetch();
    } catch (err) {
      setRecalcError(err instanceof ApiError ? err.message : 'Recalculation failed.');
    } finally {
      setIsRecalculating(false);
    }
  }

  if (isLoading) return <Spinner label="Loading site…" />;
  if (error) return <ErrorMessage message={error} />;
  if (!site) return <ErrorMessage message="Site not found." />;

  return (
    <div className="flex flex-col gap-5 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <button
          onClick={() => navigate('/sites')}
          className="text-xs font-display font-bold text-ink/50 hover:text-ink transition-colors w-fit"
        >
          ← All sites
        </button>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-display font-bold text-3xl leading-tight">{site.name}</h1>
            {site.description && (
              <p className="font-body text-sm text-ink/60 mt-1">{site.description}</p>
            )}
          </div>
          <Badge color="capgemini-light">v{latestCalculation?.calculationVersion ?? '—'}</Badge>
        </div>
      </div>

      {/* CO2 result */}
      {latestCalculation ? (
        <ResultSection calculation={latestCalculation} site={site} />
      ) : (
        <Card>
          <p className="font-body text-sm text-ink/60">No calculation yet.</p>
        </Card>
      )}

      {recalcError && <ErrorMessage message={recalcError} />}

      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          isLoading={isRecalculating}
          onClick={() => void handleRecalculate()}
        >
          ↻ Recalculate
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
        <h2 className="font-display font-bold text-base mb-4">Site inputs</h2>
        <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
          {[
            ['Area', `${site.areaSqm.toLocaleString()} m²`],
            ['Employees', site.employeeCount.toString()],
            ['Parking spaces', site.parkingSpaces.toString()],
            ['Energy / year', `${site.annualEnergyConsumption.toLocaleString()} ${site.energyUnit}`],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="font-body text-ink/50 text-xs uppercase tracking-wide">{label}</p>
              <p className="font-display font-bold">{value}</p>
            </div>
          ))}
        </div>

        {site.materials.length > 0 && (
          <div className="mt-4 border-t-2 border-ink/10 pt-4">
            <p className="font-display font-bold text-sm mb-2">Materials</p>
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
          <h2 className="font-display font-bold text-base mb-3">Calculation history</h2>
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
                  {i === 0 && <Badge color="capgemini-vibrant">Latest</Badge>}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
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
          Total CO₂ equivalent
        </p>
        <p className="font-display font-bold text-5xl leading-none">
          {formatCo2(calculation.totalCo2Kg)}
        </p>
        <p className="font-body text-sm text-ink/60 mt-1">kg CO₂e</p>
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
          label="Operations"
          value={formatCo2(calculation.operationCo2Kg)}
          unit="kg CO₂e"
          accent="capgemini-light"
        />
        {calculation.co2PerSqm !== null && (
          <MetricCard
            label="Per m²"
            value={formatCo2(calculation.co2PerSqm)}
            unit="kg/m²"
            accent="capgemini-vibrant"
          />
        )}
        {calculation.co2PerEmployee !== null && (
          <MetricCard
            label="Per employee"
            value={formatCo2(calculation.co2PerEmployee)}
            unit="kg/person"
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
        <p className="font-display font-bold text-sm mb-1">Construction vs Operations</p>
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
      <p className="font-display font-bold text-sm">Breakdown</p>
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
          Operations {operationPct.toFixed(0)}%
        </span>
      </div>
    </div>
  );
}
