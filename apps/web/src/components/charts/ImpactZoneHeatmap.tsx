import { useState } from 'react';
import type { ImpactZoneDto } from '@carbonsite/types';
import { formatCo2 } from '../../lib/format';

interface ImpactZoneHeatmapProps {
  zones: ImpactZoneDto[];
  totalCo2Kg: number;
}

// ─── French labels ────────────────────────────────────────────────────────────

const CONTRIBUTOR_FR: Record<string, string> = {
  concrete:  'Béton',
  steel:     'Acier',
  wood:      'Bois',
  glass:     'Verre',
  aluminum:  'Aluminium',
  brick:     'Brique',
  parking:   'Parking',
  kWh:       'Élec. (kWh)',
  MWh:       'Élec. (MWh)',
  GJ:        'Élec. (GJ)',
  MJ:        'Élec. (MJ)',
};

const ZONE_SHORT: Record<string, string> = {
  shell:     'Enveloppe',
  structure: 'Structure',
  interior:  'Intérieur',
  energy:    'Énergie',
  mobility:  'Mobilité',
};

// ─── Color scale (Capgemini sequential: chalk → dark blue) ───────────────────
// Stops: [r, g, b]
const COLOR_STOPS: [number, number, number][] = [
  [245, 240, 232], // chalk     #f5f0e8
  [163, 217, 242], // light     #A3D9F2
  [23,  171, 218], // vibrant   #17ABDA
  [0,   112, 173], // blue      #0070AD
  [0,    75, 115], // dark      #004B73
];

function heatColor(value: number, maxValue: number): string {
  if (value <= 0 || maxValue <= 0) return '#f5f0e8';
  const t = Math.min(value / maxValue, 1);
  const scaled = t * (COLOR_STOPS.length - 1);
  const lo = Math.floor(scaled);
  const hi = Math.min(lo + 1, COLOR_STOPS.length - 1);
  const frac = scaled - lo;
  const from = COLOR_STOPS[lo]!;
  const to   = COLOR_STOPS[hi]!;
  const r = Math.round(from[0] + (to[0] - from[0]) * frac);
  const g = Math.round(from[1] + (to[1] - from[1]) * frac);
  const b = Math.round(from[2] + (to[2] - from[2]) * frac);
  return `rgb(${r},${g},${b})`;
}

function textOnColor(value: number, maxValue: number): string {
  if (maxValue <= 0) return 'rgba(10,10,10,0.3)';
  const t = value / maxValue;
  return t > 0.42 ? '#f5f0e8' : '#0a0a0a';
}

function fmtShort(kg: number): string {
  if (kg >= 1_000_000) return `${(kg / 1_000_000).toFixed(1)}Mt`;
  if (kg >= 1_000)     return `${(kg / 1_000).toFixed(1)}kt`;
  return `${kg.toFixed(0)} kg`;
}

// ─── Tooltip state ────────────────────────────────────────────────────────────

interface HoveredCell {
  contributorName: string;
  zoneLabel: string;
  co2Kg: number;
  pctOfZone: number;   // share of the zone total
  pctOfSite: number;   // share of overall site total
}

// ─── Main component ───────────────────────────────────────────────────────────

export function ImpactZoneHeatmap({ zones, totalCo2Kg }: ImpactZoneHeatmapProps) {
  const [hovered, setHovered] = useState<HoveredCell | null>(null);

  if (zones.length === 0) {
    return (
      <div className="card p-6 text-center text-ink/50 font-body text-sm">
        Aucune zone d'impact calculée.
      </div>
    );
  }

  // ── Build the matrix ──────────────────────────────────────────────────────

  // Collect all unique contributors (preserve order: by descending total CO₂)
  const contribTotals = new Map<string, number>();
  for (const zone of zones) {
    for (const cb of zone.contributorBreakdown) {
      if (cb.co2Kg > 0) {
        contribTotals.set(cb.name, (contribTotals.get(cb.name) ?? 0) + cb.co2Kg);
      }
    }
  }
  const contributors = [...contribTotals.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name);

  // matrix[contributor][zoneId] = co2Kg
  const matrix: Record<string, Record<string, number>> = {};
  for (const zone of zones) {
    for (const cb of zone.contributorBreakdown) {
      if (!matrix[cb.name]) matrix[cb.name] = {};
      matrix[cb.name]![zone.zoneId] = cb.co2Kg;
    }
  }

  // Max cell value for color normalization
  const maxCell = Math.max(
    ...zones.flatMap((z) => z.contributorBreakdown.map((cb) => cb.co2Kg)),
    0,
  );

  const numZones = zones.length;
  const LABEL_W = 88;
  const CELL_MIN_W = 68;

  // ── Render ────────────────────────────────────────────────────────────────

  const cells: React.ReactNode[] = [];

  // ── Header row ────────────────────────────────────────────────────────────
  // Corner
  cells.push(
    <div
      key="corner"
      style={{ borderRight: '2px solid #0a0a0a', borderBottom: '2px solid #0a0a0a', backgroundColor: '#f5f0e8' }}
    />,
  );
  // Zone column headers
  for (const zone of zones) {
    cells.push(
      <div
        key={`h-${zone.zoneId}`}
        className="flex items-center justify-center px-1"
        style={{
          backgroundColor: '#f5f0e8',
          borderRight: '1px solid rgba(10,10,10,0.12)',
          borderBottom: '2px solid #0a0a0a',
          minHeight: 40,
        }}
      >
        <p
          className="font-display font-bold text-ink text-center leading-tight"
          style={{ fontSize: 10, letterSpacing: 0.3 }}
        >
          {ZONE_SHORT[zone.zoneId] ?? zone.label}
        </p>
      </div>,
    );
  }

  // ── Data rows ─────────────────────────────────────────────────────────────
  for (const contributor of contributors) {
    const isLastRow = contributor === contributors[contributors.length - 1];

    // Row label
    cells.push(
      <div
        key={`row-${contributor}`}
        className="flex items-center px-2"
        style={{
          backgroundColor: '#f5f0e8',
          borderRight: '2px solid #0a0a0a',
          borderBottom: isLastRow ? 'none' : '1px solid rgba(10,10,10,0.1)',
          minHeight: 48,
        }}
      >
        <p
          className="font-display font-bold text-ink leading-tight"
          style={{ fontSize: 10, letterSpacing: 0.2 }}
        >
          {CONTRIBUTOR_FR[contributor] ?? contributor}
        </p>
      </div>,
    );

    // Data cells
    for (let zi = 0; zi < zones.length; zi++) {
      const zone = zones[zi]!;
      const value = matrix[contributor]?.[zone.zoneId] ?? 0;
      const isLastCol = zi === zones.length - 1;
      const bg = heatColor(value, maxCell);
      const fg = textOnColor(value, maxCell);
      const pctOfZone = zone.co2Kg > 0 ? (value / zone.co2Kg) * 100 : 0;
      const pctOfSite  = totalCo2Kg > 0 ? (value / totalCo2Kg) * 100 : 0;

      cells.push(
        <div
          key={`cell-${contributor}-${zone.zoneId}`}
          className="flex flex-col items-center justify-center cursor-default transition-opacity"
          style={{
            backgroundColor: bg,
            borderRight: isLastCol ? 'none' : '1px solid rgba(10,10,10,0.12)',
            borderBottom: isLastRow ? 'none' : '1px solid rgba(10,10,10,0.12)',
            minHeight: 48,
            outline:
              hovered?.contributorName === contributor && hovered.zoneLabel === zone.label
                ? '2px solid #0a0a0a'
                : 'none',
            outlineOffset: -2,
          }}
          onMouseEnter={() =>
            value > 0
              ? setHovered({
                  contributorName: CONTRIBUTOR_FR[contributor] ?? contributor,
                  zoneLabel: zone.label,
                  co2Kg: value,
                  pctOfZone,
                  pctOfSite,
                })
              : setHovered(null)
          }
          onMouseLeave={() => setHovered(null)}
        >
          {value > 0 ? (
            <span
              style={{ fontFamily: "'DM Mono', monospace", fontWeight: 500, fontSize: 10, color: fg }}
            >
              {fmtShort(value)}
            </span>
          ) : (
            <span style={{ fontSize: 11, color: 'rgba(10,10,10,0.18)' }}>—</span>
          )}
        </div>,
      );
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Grid */}
      <div className="overflow-x-auto border-3 border-ink shadow-brutal">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `${LABEL_W}px repeat(${numZones}, minmax(${CELL_MIN_W}px, 1fr))`,
            minWidth: LABEL_W + numZones * CELL_MIN_W,
          }}
        >
          {cells}
        </div>
      </div>

      {/* Tooltip panel */}
      <div className="border-2 border-ink p-3 bg-chalk" style={{ minHeight: 56 }}>
        {hovered ? (
          <div className="flex items-center gap-4 flex-wrap">
            <div>
              <p className="font-display font-bold text-ink/40 uppercase tracking-widest" style={{ fontSize: 9 }}>
                Source
              </p>
              <p className="font-display font-bold text-ink" style={{ fontSize: 13 }}>
                {hovered.contributorName}
              </p>
            </div>
            <div style={{ width: 1, height: 32, backgroundColor: 'rgba(10,10,10,0.15)' }} />
            <div>
              <p className="font-display font-bold text-ink/40 uppercase tracking-widest" style={{ fontSize: 9 }}>
                Zone
              </p>
              <p className="font-display font-bold text-ink" style={{ fontSize: 13 }}>
                {hovered.zoneLabel}
              </p>
            </div>
            <div style={{ width: 1, height: 32, backgroundColor: 'rgba(10,10,10,0.15)' }} />
            <div>
              <p className="font-display font-bold text-ink/40 uppercase tracking-widest" style={{ fontSize: 9 }}>
                CO₂
              </p>
              <p style={{ fontFamily: "'DM Mono'", fontWeight: 700, fontSize: 16, color: '#0a0a0a' }}>
                {formatCo2(hovered.co2Kg)} kg
              </p>
            </div>
            <div>
              <p className="font-display font-bold text-ink/40 uppercase tracking-widest" style={{ fontSize: 9 }}>
                % Zone
              </p>
              <p style={{ fontFamily: "'DM Mono'", fontWeight: 700, fontSize: 16, color: '#0070AD' }}>
                {hovered.pctOfZone.toFixed(1)}%
              </p>
            </div>
            <div>
              <p className="font-display font-bold text-ink/40 uppercase tracking-widest" style={{ fontSize: 9 }}>
                % Site
              </p>
              <p style={{ fontFamily: "'DM Mono'", fontWeight: 700, fontSize: 16, color: '#004B73' }}>
                {hovered.pctOfSite.toFixed(1)}%
              </p>
            </div>
          </div>
        ) : (
          <p className="font-body text-ink/40 text-xs" style={{ lineHeight: '32px' }}>
            Survolez une cellule pour afficher le détail.
          </p>
        )}
      </div>

    </div>
  );
}

// ─── Color scale legend ───────────────────────────────────────────────────────

export function HeatmapLegend() {
  return (
    <div className="card p-4 border-3 border-ink">
      <p className="font-display font-bold text-xs text-ink/50 uppercase tracking-widest mb-2">
        Échelle CO₂ — de nul à maximal
      </p>
      <div
        className="h-3 border-2 border-ink mb-2"
        style={{
          background: `linear-gradient(to right, ${COLOR_STOPS.map(
            ([r, g, b]) => `rgb(${r},${g},${b})`,
          ).join(', ')})`,
        }}
      />
      <div className="flex justify-between text-xs font-body text-ink/50">
        <span>0 kg CO₂</span>
        <span>Impact faible</span>
        <span>Impact maximal</span>
      </div>
    </div>
  );
}
