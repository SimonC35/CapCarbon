/**
 * Formats a CO₂ value in kg to a readable string.
 * Above 1000 kg, converts to tonnes.
 */
export function formatCo2(kg: number): string {
  if (kg >= 1_000_000) {
    return `${(kg / 1_000_000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Mt`;
  }
  if (kg >= 1_000) {
    return `${(kg / 1_000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} t`;
  }
  return `${kg.toLocaleString('fr-FR', { maximumFractionDigits: 1 })}`;
}

/**
 * Formats an ISO 8601 date string into a short human-readable date.
 */
export function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
