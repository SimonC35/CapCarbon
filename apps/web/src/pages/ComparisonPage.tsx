import { useState } from 'react';
import { useSites } from '../hooks/useSites';
import { useComparison } from '../hooks/useComparison';
import { ComparisonBarChart } from '../components/charts/ComparisonBarChart';
import { formatCo2, formatDate } from '../lib/format';
import type { ComparisonSiteDto } from '@carbonsite/types';

const MIN_SITES = 2;
const MAX_SITES = 5;

export function ComparisonPage() {
  const { sites, isLoading: sitesLoading } = useSites();
  const { data, loading: comparing, error, compare, reset } = useComparison();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  function toggleSite(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_SITES) return prev;
      return [...prev, id];
    });
    reset();
  }

  function handleCompare() {
    if (selectedIds.length >= MIN_SITES) {
      compare(selectedIds);
    }
  }

  const canCompare = selectedIds.length >= MIN_SITES && !comparing;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display font-bold text-2xl text-ink">Comparaison de sites</h1>
        <p className="text-ink/60 font-body text-sm mt-1">
          Sélectionnez 2 à {MAX_SITES} sites pour les comparer.
        </p>
      </div>

      {/* Site selector */}
      <div className="card p-4">
        <h2 className="font-display font-bold text-sm text-ink mb-3 uppercase tracking-wide">
          Sélection ({selectedIds.length}/{MAX_SITES})
        </h2>

        {sitesLoading ? (
          <p className="text-sm text-ink/50 font-body">Chargement des sites…</p>
        ) : sites.length === 0 ? (
          <p className="text-sm text-ink/50 font-body">
            Aucun site disponible. Créez des sites avant de les comparer.
          </p>
        ) : (
          <div className="space-y-2">
            {sites.map((site) => {
              const isSelected = selectedIds.includes(site.id);
              const isDisabled = !isSelected && selectedIds.length >= MAX_SITES;
              const hasCalc = site.latestCalculation !== null;

              return (
                <button
                  key={site.id}
                  onClick={() => hasCalc && toggleSite(site.id)}
                  disabled={isDisabled || !hasCalc}
                  className={[
                    'w-full text-left p-3 border-3 transition-all rounded-none font-body',
                    isSelected
                      ? 'border-capgemini-blue bg-capgemini-vibrant text-chalk'
                      : isDisabled
                      ? 'border-ink/20 bg-ink/5 opacity-50 cursor-not-allowed'
                      : !hasCalc
                      ? 'border-ink/20 bg-ink/5 opacity-40 cursor-not-allowed'
                      : 'border-ink/30 hover:border-ink bg-white cursor-pointer',
                  ].join(' ')}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-display font-bold text-sm text-ink">{site.name}</span>
                      {!hasCalc && (
                        <span className="ml-2 text-xs text-ink/40">(pas de calcul)</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-ink/60">
                      {site.latestCalculation && (
                        <span className="font-display font-bold">
                          {formatCo2(site.latestCalculation.totalCo2Kg)} CO₂e
                        </span>
                      )}
                      {isSelected && (
                        <span className="w-5 h-5 bg-ink text-chalk text-center leading-5 font-bold text-xs">
                          ✓
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <button
          onClick={handleCompare}
          disabled={!canCompare}
          className={`mt-4 w-full py-3 font-display font-bold text-sm border-3 border-ink transition-all ${
            canCompare
              ? 'bg-capgemini-vibrant text-chalk hover:bg-capgemini-blue hover:text-chalk'
              : 'bg-ink/10 text-ink/30 cursor-not-allowed'
          }`}
        >
          {comparing ? 'Comparaison en cours…' : `Comparer ${selectedIds.length} site(s)`}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="card-coral p-4 font-body text-sm text-ink border-3 border-coral">
          {error}
        </div>
      )}

      {/* Results */}
      {data && (
        <div className="space-y-6 animate-fade-in">
          {/* Summary bar */}
          <ComparisonSummaryBanner
            highestEmitterId={data.summary.highestEmitterId}
            bestNormalizedId={data.summary.bestNormalizedId}
            avgTotalCo2Kg={data.summary.avgTotalCo2Kg}
            sites={data.sites}
          />

          {/* Chart */}
          <div className="card p-4">
            <h2 className="font-display font-bold text-sm text-ink mb-4 uppercase tracking-wide">
              CO₂ par site — Construction vs Exploitation
            </h2>
            <ComparisonBarChart
              sites={data.sites}
              highestEmitterId={data.summary.highestEmitterId}
            />
          </div>

          {/* KPI table */}
          <div className="card p-4">
            <h2 className="font-display font-bold text-sm text-ink mb-4 uppercase tracking-wide">
              Tableau comparatif
            </h2>
            <ComparisonTable sites={data.sites} highestEmitterId={data.summary.highestEmitterId} />
          </div>

          {/* Per-site cards */}
          <div className="space-y-3">
            {data.sites.map((site) => (
              <SiteComparisonCard
                key={site.id}
                site={site}
                avgTotalCo2Kg={data.summary.avgTotalCo2Kg}
                isHighest={site.id === data.summary.highestEmitterId}
                isBestNormalized={site.id === data.summary.bestNormalizedId}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Sub-components ────────────────────────────────────────────────────────

function ComparisonSummaryBanner({
  highestEmitterId,
  bestNormalizedId,
  avgTotalCo2Kg,
  sites,
}: {
  highestEmitterId: string;
  bestNormalizedId: string | null;
  avgTotalCo2Kg: number;
  sites: ComparisonSiteDto[];
}) {
  const highest = sites.find((s) => s.id === highestEmitterId);
  const best = bestNormalizedId ? sites.find((s) => s.id === bestNormalizedId) : null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div className="card-capgemini p-4 border-3 border-capgemini-blue">
        <p className="text-xs font-display font-bold text-ink/60 uppercase tracking-wide">
          Moyenne totale
        </p>
        <p className="font-display font-bold text-xl text-ink mt-1">
          {formatCo2(avgTotalCo2Kg)}
        </p>
        <p className="text-xs font-body text-ink/50">CO₂e tous sites</p>
      </div>

      {highest && (
        <div className="card p-4 border-3 border-ink bg-red-50">
          <p className="text-xs font-display font-bold text-ink/60 uppercase tracking-wide">
            Plus émetteur
          </p>
          <p className="font-display font-bold text-xl text-ink mt-1 truncate">
            {highest.name}
          </p>
          <p className="text-xs font-body text-ink/50">{formatCo2(highest.totalCo2Kg)}</p>
        </div>
      )}

      {best && (
        <div className="card p-4 border-3 border-ink bg-emerald-50">
          <p className="text-xs font-display font-bold text-ink/60 uppercase tracking-wide">
            Meilleur ratio/m²
          </p>
          <p className="font-display font-bold text-xl text-ink mt-1 truncate">{best.name}</p>
          <p className="text-xs font-body text-ink/50">
            {best.co2PerSqm !== null ? `${best.co2PerSqm.toFixed(1)} kg/m²` : '—'}
          </p>
        </div>
      )}
    </div>
  );
}

function ComparisonTable({
  sites,
  highestEmitterId,
}: {
  sites: ComparisonSiteDto[];
  highestEmitterId: string;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse font-body">
        <thead>
          <tr className="bg-ink text-chalk">
            <th className="text-left py-2 px-3 font-display text-xs uppercase tracking-wide">Site</th>
            <th className="text-right py-2 px-3 font-display text-xs uppercase tracking-wide">Total CO₂e</th>
            <th className="text-right py-2 px-3 font-display text-xs uppercase tracking-wide">Constr.</th>
            <th className="text-right py-2 px-3 font-display text-xs uppercase tracking-wide">Exploit.</th>
            <th className="text-right py-2 px-3 font-display text-xs uppercase tracking-wide">kg/m²</th>
            <th className="text-right py-2 px-3 font-display text-xs uppercase tracking-wide">Facteurs</th>
          </tr>
        </thead>
        <tbody>
          {sites.map((site, i) => (
            <tr
              key={site.id}
              className={[
                i % 2 === 0 ? 'bg-white' : 'bg-chalk/60',
                site.id === highestEmitterId ? 'border-l-4 border-red-400' : '',
              ].join(' ')}
            >
              <td className="py-2 px-3 font-display font-bold text-ink truncate max-w-[120px]">
                {site.name}
              </td>
              <td className="py-2 px-3 text-right font-display font-bold text-ink">
                {formatCo2(site.totalCo2Kg)}
              </td>
              <td className="py-2 px-3 text-right text-ink/70">
                {formatCo2(site.constructionCo2Kg)}
              </td>
              <td className="py-2 px-3 text-right text-ink/70">
                {formatCo2(site.operationCo2Kg)}
              </td>
              <td className="py-2 px-3 text-right text-ink/70">
                {site.co2PerSqm !== null ? `${site.co2PerSqm.toFixed(1)}` : '—'}
              </td>
              <td className="py-2 px-3 text-right">
                <FactorSourceBadge source={site.factorSource} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SiteComparisonCard({
  site,
  avgTotalCo2Kg,
  isHighest,
  isBestNormalized,
}: {
  site: ComparisonSiteDto;
  avgTotalCo2Kg: number;
  isHighest: boolean;
  isBestNormalized: boolean;
}) {
  const deltaVsAvg = site.totalCo2Kg - avgTotalCo2Kg;
  const deltaSign = deltaVsAvg > 0 ? '+' : '';

  return (
    <div
      className={`card p-4 border-3 ${
        isHighest ? 'border-red-400 bg-red-50' : isBestNormalized ? 'border-emerald-400 bg-emerald-50' : 'border-ink'
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-display font-bold text-base text-ink">{site.name}</h3>
          <p className="text-xs text-ink/50 font-body">Calculé le {formatDate(site.calculatedAt)}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          {isHighest && (
            <span className="text-xs font-display font-bold bg-red-500 text-white px-2 py-0.5">
              ▲ Plus émetteur
            </span>
          )}
          {isBestNormalized && (
            <span className="text-xs font-display font-bold bg-emerald-500 text-white px-2 py-0.5">
              ★ Meilleur/m²
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <p className="text-xs font-display font-bold text-ink/50 uppercase">Total</p>
          <p className="font-display font-bold text-ink">{formatCo2(site.totalCo2Kg)}</p>
        </div>
        <div>
          <p className="text-xs font-display font-bold text-ink/50 uppercase">vs moyenne</p>
          <p className={`font-display font-bold ${deltaVsAvg > 0 ? 'text-red-500' : 'text-emerald-600'}`}>
            {deltaSign}{formatCo2(Math.abs(deltaVsAvg))}
          </p>
        </div>
        <div>
          <p className="text-xs font-display font-bold text-ink/50 uppercase">CO₂/m²</p>
          <p className="font-display font-bold text-ink">
            {site.co2PerSqm !== null ? `${site.co2PerSqm.toFixed(1)} kg` : '—'}
          </p>
        </div>
        <div>
          <p className="text-xs font-display font-bold text-ink/50 uppercase">CO₂/employé</p>
          <p className="font-display font-bold text-ink">
            {site.co2PerEmployee !== null ? `${site.co2PerEmployee.toFixed(0)} kg` : '—'}
          </p>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t-2 border-ink/10">
        <FactorSourceBadge source={site.factorSource} />
      </div>
    </div>
  );
}

function FactorSourceBadge({ source }: { source: string | null }) {
  if (source === 'base_carbone_api') {
    return (
      <span className="inline-block text-xs font-display font-bold bg-emerald-100 border-2 border-emerald-400 text-emerald-700 px-2 py-0.5">
        ADEME Base Carbone
      </span>
    );
  }
  if (source === 'mixed') {
    return (
      <span className="inline-block text-xs font-display font-bold bg-yellow-100 border-2 border-yellow-400 text-yellow-700 px-2 py-0.5">
        ADEME + local
      </span>
    );
  }
  return (
    <span className="inline-block text-xs font-display font-bold bg-ink/10 border-2 border-ink/30 text-ink/60 px-2 py-0.5">
      Référence locale
    </span>
  );
}
