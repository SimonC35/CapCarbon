import type { ImpactZoneDto, ZoneIntensity } from '@carbonsite/types';
import { formatCo2 } from '../../lib/format';
import { CHART_COLORS } from '../../lib/chart-tokens';

interface ImpactZoneHeatmapProps {
  zones: ImpactZoneDto[];
  totalCo2Kg: number;
}

const INTENSITY_STYLES = {
  low:      { card: 'card-impact-low',      badge: 'border-impact-low/70 text-impact-low',           label: 'Faible' },
  medium:   { card: 'card-impact-medium',   badge: 'border-impact-medium/70 text-impact-medium',     label: 'Modéré' },
  high:     { card: 'card-impact-high',     badge: 'border-impact-high/70 text-impact-high',         label: 'Élevé' },
  critical: { card: 'card-impact-critical', badge: 'border-impact-critical/70 text-impact-critical', label: 'Critique' },
} satisfies Record<string, { card: string; badge: string; label: string }>;

export function ImpactZoneHeatmap({ zones, totalCo2Kg }: ImpactZoneHeatmapProps) {
  if (zones.length === 0) {
    return (
      <div className="card p-6 text-center text-ink/50 font-body text-sm">
        Aucune zone d'impact calculée.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {zones.map((zone) => {
        const intensity = zone.intensity as keyof typeof INTENSITY_STYLES;
        const style = INTENSITY_STYLES[intensity] ?? INTENSITY_STYLES.low;
        const barWidth = Math.min(zone.percentageOfTotal, 100);

        return (
          <div
            key={zone.zoneId}
            className={`${style.card} p-4`}
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <p className="font-display font-bold text-sm text-ink">{zone.label}</p>
                {zone.contributors.length > 0 && (
                  <p className="text-xs text-ink/60 font-body mt-0.5">
                    {zone.contributors.join(', ')}
                  </p>
                )}
              </div>
              <div className="text-right flex-shrink-0">
                <p className="font-display font-bold text-sm text-ink">
                  {formatCo2(zone.co2Kg)}
                </p>
                <span className={`inline-block text-xs font-display font-bold px-2 py-0.5 rounded-none border-2 bg-chalk/80 ${style.badge}`}>
                  {style.label}
                </span>
              </div>
            </div>

            {/* Impact bar */}
            <div className="h-2 rounded-none bg-chalk/60 border border-ink/20">
              <div
                className="h-full rounded-none transition-all"
                style={{
                  width: `${barWidth}%`,
                  backgroundColor: getBarColor(zone.intensity),
                }}
              />
            </div>
            <p className="text-xs text-ink/50 font-body mt-1 text-right">
              {zone.percentageOfTotal.toFixed(1)}% du total site ({formatCo2(totalCo2Kg)})
            </p>
          </div>
        );
      })}
    </div>
  );
}

function getBarColor(intensity: ZoneIntensity): string {
  switch (intensity) {
    case 'critical': return CHART_COLORS.impactCritical;
    case 'high':     return CHART_COLORS.impactHigh;
    case 'medium':   return CHART_COLORS.impactMedium;
    case 'low':
    default:         return CHART_COLORS.impactLow;
  }
}
