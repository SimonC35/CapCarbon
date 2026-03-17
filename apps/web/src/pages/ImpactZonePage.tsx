import { useParams, Link } from 'react-router-dom';
import { useImpactZones } from '../hooks/useImpactZones';
import { ImpactZoneHeatmap, HeatmapLegend } from '../components/charts/ImpactZoneHeatmap';
import { formatCo2, formatDate } from '../lib/format';
import type { ZoneIntensity } from '@carbonsite/types';

const INTENSITY_COLORS: Record<ZoneIntensity, string> = {
  low:      '#10b981',
  medium:   '#eab308',
  high:     '#f97316',
  critical: '#ef4444',
};

const INTENSITY_LABEL: Record<ZoneIntensity, string> = {
  low:      'Faible',
  medium:   'Modéré',
  high:     'Élevé',
  critical: 'Critique',
};

export function ImpactZonePage() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error } = useImpactZones(id);

  return (
    <div className="flex flex-col gap-5 animate-slide-up">
      {/* Header */}
      <div>
        <Link
          to={`/sites/${id ?? ''}`}
          className="text-xs font-display font-bold text-ink/50 hover:text-ink transition-colors"
        >
          ← Retour au site
        </Link>
        <h1 className="font-display font-bold text-3xl mt-2">Zones d'impact</h1>
        <p className="text-ink/60 font-body text-sm mt-1">
          Répartition des émissions CO₂ par zone fonctionnelle du site.
        </p>
      </div>

      {loading && (
        <div className="card p-6 text-center">
          <p className="text-sm text-ink/50 font-body animate-pulse">Calcul des zones…</p>
        </div>
      )}

      {error && (
        <div className="card p-4 border-2 border-coral font-body text-sm text-ink bg-coral/5">
          {error}
        </div>
      )}

      {data && (
        <div className="flex flex-col gap-5 animate-fade-in">
          {/* Total hero */}
          <div className="card-capgemini p-5">
            <p className="font-body text-xs uppercase tracking-widest text-ink/50 mb-1">
              CO₂ total site
            </p>
            <p className="font-display font-bold text-4xl leading-none">
              {formatCo2(data.totalCo2Kg)}
            </p>
            <div className="flex items-center justify-between mt-1">
              <p className="font-body text-sm text-ink/60">kg CO₂e</p>
              <p className="font-mono text-xs text-ink/40">
                {formatDate(data.calculatedAt)}
              </p>
            </div>
          </div>

          {/* Treemap heatmap */}
          <div>
            <p className="font-display font-bold text-xs uppercase tracking-widest text-ink/50 mb-2">
              Carte d'intensité — surface ∝ CO₂
            </p>
            <ImpactZoneHeatmap zones={data.zones} totalCo2Kg={data.totalCo2Kg} />
          </div>

          {/* Color scale legend */}
          <HeatmapLegend />

          {/* Ranked detail list */}
          <div className="card p-4">
            <p className="font-display font-bold text-xs uppercase tracking-widest text-ink/50 mb-3">
              Détail par zone
            </p>
            <div className="flex flex-col divide-y-2 divide-ink/10">
              {[...data.zones].sort((a, b) => b.co2Kg - a.co2Kg).map((zone, i) => {
                const intensity = zone.intensity as ZoneIntensity;
                return (
                  <div key={zone.zoneId} className="py-3 flex items-center gap-3">
                    {/* Rank */}
                    <span className="font-mono text-xs font-bold bg-ink text-chalk px-1.5 py-0.5 flex-shrink-0">
                      #{i + 1}
                    </span>

                    {/* Intensity dot */}
                    <span
                      className="flex-shrink-0 w-3 h-3 border-2 border-ink"
                      style={{ backgroundColor: INTENSITY_COLORS[intensity] }}
                    />

                    {/* Label + contributors */}
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-bold text-sm">{zone.label}</p>
                      {zone.contributors.length > 0 && (
                        <p className="font-body text-xs text-ink/50 truncate">
                          {zone.contributors.join(' · ')}
                        </p>
                      )}
                    </div>

                    {/* Values */}
                    <div className="text-right flex-shrink-0">
                      <p className="font-mono font-bold text-sm">{formatCo2(zone.co2Kg)}</p>
                      <p className="font-body text-xs text-ink/50">
                        {zone.percentageOfTotal.toFixed(1)}%{' '}
                        <span
                          className="font-display font-bold"
                          style={{ color: INTENSITY_COLORS[intensity] }}
                        >
                          {INTENSITY_LABEL[intensity]}
                        </span>
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Note */}
          <p className="text-xs font-body text-ink/35 border-t-2 border-ink/10 pt-3">
            Note : les zones utilisent les facteurs locaux de référence. Le total peut légèrement
            différer du calcul principal si des facteurs ADEME ont été appliqués — les proportions
            restent représentatives.
          </p>
        </div>
      )}
    </div>
  );
}
