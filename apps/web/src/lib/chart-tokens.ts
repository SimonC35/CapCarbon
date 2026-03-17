/**
 * Centralized color and style constants for Recharts components.
 * Recharts accepts color values as strings (not CSS classes), so we define
 * them here using the same values as our CSS variables in index.css.
 */

export const CHART_COLORS = {
  ink:               '#0a0a0a',
  chalk:             '#f5f0e8',
  capgeminiBlue:     '#0070AD',
  capgeminiVibrant:  '#17ABDA',
  capgeminiDark:     '#004B73',
  capgeminiLight:    '#A3D9F2',
  coral:             '#ff6b4a',
  impactLow:         '#10b981',
  impactMedium:      '#eab308',
  impactHigh:        '#f97316',
  impactCritical:    '#ef4444',
} as const;

/** Shared contentStyle for Recharts <Tooltip> */
export const CHART_TOOLTIP_STYLE = {
  border: `2px solid ${CHART_COLORS.ink}`,
  borderRadius: 0,
  fontFamily: 'var(--font-display, "Space Grotesk", sans-serif)',
  fontWeight: 700,
  fontSize: 12,
  backgroundColor: CHART_COLORS.chalk,
} as const;

/** Tick style for display-font axes (X labels) */
export const CHART_TICK_DISPLAY = {
  fontFamily: 'var(--font-display, "Space Grotesk", sans-serif)',
  fontWeight: 700,
  fontSize: 11,
  fill: CHART_COLORS.ink,
} as const;

/** Tick style for mono-font axes (Y values) */
export const CHART_TICK_MONO = {
  fontFamily: 'var(--font-mono, "DM Mono", monospace)',
  fontWeight: 700,
  fontSize: 10,
  fill: CHART_COLORS.ink,
} as const;

/** Axis line style */
export const CHART_AXIS_LINE = {
  stroke: CHART_COLORS.ink,
  strokeWidth: 2,
} as const;

/** CartesianGrid stroke — ink at 13% opacity */
export const CHART_GRID_STROKE = `${CHART_COLORS.ink}22`;
