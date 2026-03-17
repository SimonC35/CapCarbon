import type { ImpactZoneDto, ZoneIntensity } from '@carbonsite/types';
import { formatCo2 } from '../../lib/format';

interface ImpactZoneHeatmapProps {
  zones: ImpactZoneDto[];
  totalCo2Kg: number;
}

const INTENSITY_STYLES: Record<ZoneIntensity, { bg: string; border: string; label: string }> = {
  low:      { bg: 'bg-emerald-100',  border: 'border-emerald-400', label: 'Faible' },
  medium:   { bg: 'bg-yellow-100',   border: 'border-yellow-400',  label: 'Modéré' },
  high:     { bg: 'bg-orange-100',   border: 'border-orange-400',  label: 'Élevé' },
  critical: { bg: 'bg-red-100',      border: 'border-red-500',     label: 'Critique' },
};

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
        const style = INTENSITY_STYLES[zone.intensity];
        const barWidth = Math.min(zone.percentageOfTotal, 100);

        return (
          <div
            key={zone.zoneId}
            className={`card p-4 border-3 ${style.border} ${style.bg}`}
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
                <span className={`inline-block text-xs font-display font-bold px-2 py-0.5 rounded border-2 ${style.border} bg-white`}>
                  {style.label}
                </span>
              </div>
            </div>

            {/* Impact bar */}
            <div className="h-2 rounded bg-white border border-ink/20">
              <div
                className={`h-full rounded transition-all`}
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
    case 'critical': return '#ef4444';
    case 'high':     return '#f97316';
    case 'medium':   return '#eab308';
    case 'low':      return '#10b981';
  }
}
