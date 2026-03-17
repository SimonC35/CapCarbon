import { useParams, Link } from 'react-router-dom';
import { useImpactZones } from '../hooks/useImpactZones';
import { ImpactZoneHeatmap } from '../components/charts/ImpactZoneHeatmap';
import { formatCo2, formatDate } from '../lib/format';

export function ImpactZonePage() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error } = useImpactZones(id);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          to={`/sites/${id ?? ''}`}
          className="text-xs font-display font-bold text-ink/50 hover:text-ink transition-colors"
        >
          ← Retour au site
        </Link>
      </div>

      <div>
        <h1 className="font-display font-bold text-2xl text-ink">Zones d'impact</h1>
        <p className="text-ink/60 font-body text-sm mt-1">
          Visualisation des sources d'émission par zone fonctionnelle.
        </p>
      </div>

      {loading && (
        <div className="card p-6 text-center">
          <p className="text-sm text-ink/50 font-body animate-pulse">Calcul des zones…</p>
        </div>
      )}

      {error && (
        <div className="card p-4 border-3 border-ink bg-red-50 font-body text-sm text-ink">
          {error}
        </div>
      )}

      {data && (
        <div className="space-y-6 animate-fade-in">
          {/* Total */}
          <div className="card-capgemini p-4 border-3 border-capgemini-blue">
            <p className="text-xs font-display font-bold text-ink/60 uppercase tracking-wide">
              Total site
            </p>
            <p className="font-display font-bold text-2xl text-ink mt-1">
              {formatCo2(data.totalCo2Kg)}
            </p>
            <p className="text-xs font-body text-ink/50">
              Calculé le {formatDate(data.calculatedAt)}
            </p>
          </div>

          {/* Zone heatmap */}
          <div>
            <h2 className="font-display font-bold text-sm text-ink mb-3 uppercase tracking-wide">
              Intensité par zone
            </h2>
            <ImpactZoneHeatmap zones={data.zones} totalCo2Kg={data.totalCo2Kg} />
          </div>

          {/* Legend */}
          <div className="card p-4 border-3 border-ink/30">
            <h3 className="font-display font-bold text-xs text-ink/60 uppercase tracking-wide mb-3">
              Légende des intensités
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-body">
              {[
                { label: 'Faible', color: 'bg-emerald-100 border-emerald-400', pct: '< 10%' },
                { label: 'Modéré', color: 'bg-yellow-100 border-yellow-400', pct: '10–25%' },
                { label: 'Élevé', color: 'bg-orange-100 border-orange-400', pct: '25–40%' },
                { label: 'Critique', color: 'bg-red-100 border-red-500', pct: '> 40%' },
              ].map(({ label, color, pct }) => (
                <div key={label} className={`p-2 border-2 ${color}`}>
                  <p className="font-display font-bold text-ink">{label}</p>
                  <p className="text-ink/60">{pct} du total</p>
                </div>
              ))}
            </div>
          </div>

          {/* Assumption note */}
          <p className="text-xs font-body text-ink/40 border-t-2 border-ink/10 pt-3">
            Note : les valeurs des zones utilisent les facteurs locaux de référence pour la
            décomposition par catégorie. Le total peut légèrement différer du calcul principal
            si des facteurs ADEME ont été appliqués — les proportions restent représentatives.
          </p>
        </div>
      )}
    </div>
  );
}
