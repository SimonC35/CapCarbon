import PDFDocument from 'pdfkit';
import type { SiteReportData } from './reporting.types.js';

// ─── Colour palette (neobrutalist-adjacent, print-safe) ───────────────────
const COLORS = {
  black: '#000000',
  white: '#FFFFFF',
  lime: '#CCFF00',
  accent: '#1a1a1a',
  muted: '#555555',
  border: '#888888',
  rowAlt: '#F5F5F5',
} as const;

const FONT = {
  normal: 'Helvetica',
  bold: 'Helvetica-Bold',
} as const;

/**
 * Generates a PDF report for a single site and pipes it to the provided writable.
 * Returns a Promise that resolves when the PDF stream ends.
 *
 * Layout:
 *   1. Header (site name, generation date, user)
 *   2. Site identity (area, employees, parking, energy)
 *   3. KPI summary (total CO₂, construction, operation, ratios)
 *   4. Materials table
 *   5. History table (last 10 calculations)
 *   6. Factor source note
 */
export function generateSiteReportPdf(
  data: SiteReportData,
  output: NodeJS.WritableStream,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 50, bottom: 50, left: 50, right: 50 },
      info: {
        Title: `Rapport Carbone — ${data.site.name}`,
        Author: data.generatedBy,
        Creator: 'CarbonSite Palier 3',
      },
    });

    doc.pipe(output);
    doc.on('error', reject);
    output.on('finish', resolve);
    output.on('error', reject);

    // ── 1. Header ───────────────────────────────────────────────────────
    drawHeader(doc, data);

    // ── 2. Site identity ────────────────────────────────────────────────
    doc.moveDown(1.5);
    drawSection(doc, 'Identité du site');
    drawTwoColumnRows(doc, [
      ['Surface', `${data.site.areaSqm.toLocaleString('fr-FR')} m²`],
      ['Employés', `${data.site.employeeCount}`],
      ['Places de parking', `${data.site.parkingSpaces}`],
      ['Consommation énergie',
        `${data.site.annualEnergyConsumption.toLocaleString('fr-FR')} ${data.site.energyUnit}/an`],
    ]);

    if (data.site.description) {
      doc.moveDown(0.5)
        .font(FONT.normal).fontSize(9).fillColor(COLORS.muted)
        .text(data.site.description, { width: 495 });
    }

    // ── 3. KPI summary ──────────────────────────────────────────────────
    doc.moveDown(1.5);
    drawSection(doc, 'Résultats carbone');
    drawKpiBlock(doc, data);

    // ── 4. Materials table ──────────────────────────────────────────────
    if (data.materials.length > 0) {
      doc.moveDown(1.5);
      drawSection(doc, 'Matériaux utilisés');
      drawMaterialsTable(doc, data);
    }

    // ── 5. History table ────────────────────────────────────────────────
    if (data.history.length > 0) {
      doc.addPage();
      drawSection(doc, 'Historique des calculs');
      drawHistoryTable(doc, data);
    }

    // ── 6. Factor source note ────────────────────────────────────────────
    doc.moveDown(2);
    drawFactorNote(doc, data);

    // ── Footer ───────────────────────────────────────────────────────────
    drawFooter(doc, data);

    doc.end();
  });
}

// ─── Section helpers ───────────────────────────────────────────────────────

function drawHeader(doc: PDFKit.PDFDocument, data: SiteReportData): void {
  // Black background header bar
  doc.rect(50, 50, 495, 56).fill(COLORS.black);

  doc.font(FONT.bold).fontSize(18).fillColor(COLORS.lime)
    .text('RAPPORT CARBONE', 62, 60, { width: 300 });

  doc.font(FONT.normal).fontSize(9).fillColor(COLORS.white)
    .text(`Généré le ${formatDate(data.generatedAt)}`, 62, 82)
    .text(`Par : ${data.generatedBy}`, 62, 93);

  // Site name below header
  doc.moveDown(0.2);
  doc.font(FONT.bold).fontSize(20).fillColor(COLORS.black)
    .text(data.site.name, 50, 120, { width: 495 });

  doc.moveTo(50, doc.y + 4).lineTo(545, doc.y + 4).stroke(COLORS.black);
}

function drawSection(doc: PDFKit.PDFDocument, title: string): void {
  const y = doc.y;
  doc.rect(50, y, 495, 22).fill(COLORS.black);
  doc.font(FONT.bold).fontSize(11).fillColor(COLORS.white)
    .text(title.toUpperCase(), 58, y + 6, { width: 480 });
  doc.moveDown(0.8);
}

function drawTwoColumnRows(
  doc: PDFKit.PDFDocument,
  rows: [string, string][],
): void {
  rows.forEach(([label, value], i) => {
    const y = doc.y;
    if (i % 2 === 0) {
      doc.rect(50, y, 495, 18).fill(COLORS.rowAlt);
    }
    doc.font(FONT.bold).fontSize(9).fillColor(COLORS.muted)
      .text(label, 58, y + 4, { width: 200, continued: false });
    doc.font(FONT.normal).fontSize(9).fillColor(COLORS.black)
      .text(value, 260, y + 4, { width: 280 });
    doc.moveDown(0.5);
  });
}

function drawKpiBlock(doc: PDFKit.PDFDocument, data: SiteReportData): void {
  const { kpis } = data;

  // Large total CO₂
  doc.rect(50, doc.y, 495, 40).fill(COLORS.lime).stroke(COLORS.black);
  const boxY = doc.y;
  doc.font(FONT.bold).fontSize(22).fillColor(COLORS.black)
    .text(
      `${formatCo2(kpis.totalCo2Kg)} CO₂e total`,
      58, boxY + 10, { width: 480 },
    );
  doc.moveDown(2.2);

  drawTwoColumnRows(doc, [
    ['Construction (matériaux)', `${formatCo2(kpis.constructionCo2Kg)} CO₂e`],
    ['Exploitation (énergie + parking)', `${formatCo2(kpis.operationCo2Kg)} CO₂e`],
    ['CO₂ par m²', kpis.co2PerSqm !== null ? `${kpis.co2PerSqm.toFixed(1)} kg CO₂e/m²` : '—'],
    ['CO₂ par employé', kpis.co2PerEmployee !== null ? `${kpis.co2PerEmployee.toFixed(1)} kg CO₂e/employé` : '—'],
    ['Version du calcul', kpis.calculationVersion],
    ['Date du calcul', formatDate(kpis.calculatedAt)],
  ]);
}

function drawMaterialsTable(doc: PDFKit.PDFDocument, data: SiteReportData): void {
  type Col = { header: string; width: number };
  const cols: Col[] = [
    { header: 'Matériau', width: 250 },
    { header: 'Quantité', width: 120 },
    { header: 'Unité', width: 120 },
  ];
  const startX = 50;
  let y = doc.y;

  // Header row
  doc.rect(startX, y, 495, 18).fill(COLORS.accent);
  let x = startX + 8;
  for (const col of cols) {
    doc.font(FONT.bold).fontSize(9).fillColor(COLORS.white)
      .text(col.header, x, y + 5, { width: col.width - 8 });
    x += col.width;
  }
  y += 18;

  data.materials.forEach((m, i) => {
    const rowY = y;
    if (i % 2 !== 0) doc.rect(startX, rowY, 495, 16).fill(COLORS.rowAlt);
    let cx = startX + 8;
    const cells = [m.materialType, m.quantity.toLocaleString('fr-FR'), m.quantityUnit];
    cols.forEach((col, j) => {
      doc.font(FONT.normal).fontSize(9).fillColor(COLORS.black)
        .text(cells[j] ?? '', cx, rowY + 4, { width: col.width - 8 });
      cx += col.width;
    });
    y += 16;
  });

  doc.y = y;
  doc.moveDown(0.5);
}

function drawHistoryTable(doc: PDFKit.PDFDocument, data: SiteReportData): void {
  type Col = { header: string; width: number };
  const cols: Col[] = [
    { header: 'Date du calcul', width: 180 },
    { header: 'Total CO₂e', width: 160 },
    { header: 'Source facteurs', width: 150 },
  ];
  const startX = 50;
  let y = doc.y;

  doc.rect(startX, y, 495, 18).fill(COLORS.accent);
  let x = startX + 8;
  for (const col of cols) {
    doc.font(FONT.bold).fontSize(9).fillColor(COLORS.white)
      .text(col.header, x, y + 5, { width: col.width - 8 });
    x += col.width;
  }
  y += 18;

  data.history.forEach((entry, i) => {
    const rowY = y;
    if (i % 2 !== 0) doc.rect(startX, rowY, 495, 16).fill(COLORS.rowAlt);
    let cx = startX + 8;
    const cells = [
      formatDate(entry.calculatedAt),
      formatCo2(entry.totalCo2Kg),
      formatFactorSource(entry.factorSource),
    ];
    cols.forEach((col, j) => {
      doc.font(FONT.normal).fontSize(9).fillColor(COLORS.black)
        .text(cells[j] ?? '', cx, rowY + 4, { width: col.width - 8 });
      cx += col.width;
    });
    y += 16;
  });

  doc.y = y;
  doc.moveDown(0.5);
}

function drawFactorNote(doc: PDFKit.PDFDocument, data: SiteReportData): void {
  const source = data.kpis.factorSource;
  const noteText =
    source === 'base_carbone_api'
      ? 'Les facteurs d\'émission utilisés pour ce calcul proviennent de la Base Carbone ADEME (données ouvertes, data.ademe.fr).'
      : source === 'mixed'
      ? 'Ce calcul utilise un mix de facteurs ADEME Base Carbone et de valeurs locales de référence (fallback).'
      : 'Les facteurs d\'émission utilisés sont des valeurs de référence locales basées sur les données ADEME Base Carbone.';

  doc.rect(50, doc.y, 495, 2).fill(COLORS.border);
  doc.moveDown(0.5);
  doc.font(FONT.bold).fontSize(8).fillColor(COLORS.muted)
    .text('Note sur les facteurs d\'émission', 50);
  doc.font(FONT.normal).fontSize(8).fillColor(COLORS.muted)
    .text(noteText, 50, undefined, { width: 495 });
}

function drawFooter(doc: PDFKit.PDFDocument, data: SiteReportData): void {
  const pages = doc.bufferedPageRange();
  for (let i = 0; i < pages.count; i++) {
    doc.switchToPage(pages.start + i);
    doc.font(FONT.normal).fontSize(7).fillColor(COLORS.border)
      .text(
        `CarbonSite — ${data.site.name} — Page ${i + 1}/${pages.count}`,
        50, 790, { width: 495, align: 'center' },
      );
  }
}

// ─── Format helpers ────────────────────────────────────────────────────────

function formatCo2(kg: number): string {
  if (kg >= 1_000_000) return `${(kg / 1_000_000).toFixed(2)} Mt CO₂e`;
  if (kg >= 1_000) return `${(kg / 1_000).toFixed(2)} t CO₂e`;
  return `${kg.toFixed(1)} kg CO₂e`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function formatFactorSource(source: string | null): string {
  if (source === 'base_carbone_api') return 'ADEME Base Carbone';
  if (source === 'mixed') return 'ADEME + local';
  return 'Référence locale';
}
