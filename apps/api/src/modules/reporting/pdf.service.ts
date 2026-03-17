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
 *   3. KPI summary (total CO2, construction, operation, ratios)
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
      margins: { top: 40, bottom: 40, left: 45, right: 45 },
      bufferPages: true,
      info: {
        Title: `Rapport Carbone — ${data.site.name}`,
        Author: data.generatedBy,
        Creator: 'CapCarbon Palier 3',
      },
    });

    doc.pipe(output);
    doc.on('error', reject);
    output.on('finish', resolve);
    output.on('error', reject);

    // ── 1. Header ───────────────────────────────────────────────────────
    drawHeader(doc, data);

    // ── 2. Site identity ────────────────────────────────────────────────
    doc.moveDown(0.8);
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
    doc.moveDown(0.8);
    drawSection(doc, 'Résultats carbone');
    drawKpiBlock(doc, data);

    // ── 4. Materials table ──────────────────────────────────────────────
    if (data.materials.length > 0) {
      doc.moveDown(0.8);
      drawSection(doc, 'Matériaux utilisés');
      drawMaterialsTable(doc, data);
    }

    // ── 5. History table ────────────────────────────────────────────────
    if (data.history.length > 0) {
      doc.moveDown(0.8);
      drawSection(doc, 'Historique des calculs');
      drawHistoryTable(doc, data);
    }

    // ── 6. Factor source note + footer (fixed at bottom of page) ─────────
    drawFooter(doc, data);

    doc.end();
  });
}

// ─── Section helpers ───────────────────────────────────────────────────────

function drawHeader(doc: PDFKit.PDFDocument, data: SiteReportData): void {
  const L = 45;
  const W = 505;
  // Black background header bar
  doc.rect(L, 40, W, 44).fill(COLORS.black);

  doc.font(FONT.bold).fontSize(15).fillColor(COLORS.lime)
    .text('RAPPORT CARBONE', L + 10, 48, { width: 280 });

  doc.font(FONT.normal).fontSize(8).fillColor(COLORS.white)
    .text(`Généré le ${formatDate(data.generatedAt)}   |   Par : ${data.generatedBy}`, L + 10, 68, { width: W - 20 });

  // Site name below header
  doc.font(FONT.bold).fontSize(16).fillColor(COLORS.black)
    .text(data.site.name, L, 92, { width: W });

  doc.moveTo(L, doc.y + 2).lineTo(L + W, doc.y + 2).stroke(COLORS.black);
}

function drawSection(doc: PDFKit.PDFDocument, title: string): void {
  const y = doc.y;
  doc.rect(45, y, 505, 18).fill(COLORS.black);
  doc.font(FONT.bold).fontSize(9).fillColor(COLORS.white)
    .text(title.toUpperCase(), 53, y + 5, { width: 490 });
  doc.moveDown(0.6);
}

function drawTwoColumnRows(
  doc: PDFKit.PDFDocument,
  rows: [string, string][],
): void {
  rows.forEach(([label, value], i) => {
    const y = doc.y;
    if (i % 2 === 0) {
      doc.rect(45, y, 505, 14).fill(COLORS.rowAlt);
    }
    doc.font(FONT.bold).fontSize(8).fillColor(COLORS.muted)
      .text(label, 53, y + 3, { width: 200, continued: false });
    doc.font(FONT.normal).fontSize(8).fillColor(COLORS.black)
      .text(value, 255, y + 3, { width: 290 });
    doc.moveDown(0.35);
  });
}

function drawKpiBlock(doc: PDFKit.PDFDocument, data: SiteReportData): void {
  const { kpis } = data;

  // Large total CO2
  doc.rect(45, doc.y, 505, 30).fill(COLORS.lime).stroke(COLORS.black);
  const boxY = doc.y;
  doc.font(FONT.bold).fontSize(17).fillColor(COLORS.black)
    .text(
      `${formatCo2(kpis.totalCo2Kg)} CO2e total`,
      53, boxY + 8, { width: 490 },
    );
  doc.moveDown(1.6);

  drawTwoColumnRows(doc, [
    ['Construction (matériaux)', `${formatCo2(kpis.constructionCo2Kg)} CO2e`],
    ['Exploitation (énergie + parking)', `${formatCo2(kpis.operationCo2Kg)} CO2e`],
    ['CO2 par m²', kpis.co2PerSqm !== null ? `${kpis.co2PerSqm.toFixed(1)} kg CO2e/m²` : '—'],
    ['CO2 par employé', kpis.co2PerEmployee !== null ? `${kpis.co2PerEmployee.toFixed(1)} kg CO2e/employé` : '—'],
    ['Version du calcul', kpis.calculationVersion],
    ['Date du calcul', formatDate(kpis.calculatedAt)],
  ]);
}

function drawMaterialsTable(doc: PDFKit.PDFDocument, data: SiteReportData): void {
  type Col = { header: string; width: number };
  const cols: Col[] = [
    { header: 'Matériau', width: 255 },
    { header: 'Quantité', width: 125 },
    { header: 'Unité', width: 125 },
  ];
  const startX = 45;
  let y = doc.y;

  // Header row
  doc.rect(startX, y, 505, 15).fill(COLORS.accent);
  let x = startX + 7;
  for (const col of cols) {
    doc.font(FONT.bold).fontSize(8).fillColor(COLORS.white)
      .text(col.header, x, y + 4, { width: col.width - 7 });
    x += col.width;
  }
  y += 15;

  data.materials.forEach((m, i) => {
    const rowY = y;
    if (i % 2 !== 0) doc.rect(startX, rowY, 505, 13).fill(COLORS.rowAlt);
    let cx = startX + 7;
    const cells = [m.materialType, m.quantity.toLocaleString('fr-FR'), m.quantityUnit];
    cols.forEach((col, j) => {
      doc.font(FONT.normal).fontSize(8).fillColor(COLORS.black)
        .text(cells[j] ?? '', cx, rowY + 3, { width: col.width - 7 });
      cx += col.width;
    });
    y += 13;
  });

  doc.y = y;
  doc.moveDown(0.3);
}

function drawHistoryTable(doc: PDFKit.PDFDocument, data: SiteReportData): void {
  type Col = { header: string; width: number };
  const cols: Col[] = [
    { header: 'Date du calcul', width: 185 },
    { header: 'Total CO2e', width: 160 },
    { header: 'Source facteurs', width: 160 },
  ];
  const startX = 45;
  let y = doc.y;
  // Limit to last 5 entries to keep report on one page
  const entries = data.history.slice(0, 5);

  doc.rect(startX, y, 505, 15).fill(COLORS.accent);
  let x = startX + 7;
  for (const col of cols) {
    doc.font(FONT.bold).fontSize(8).fillColor(COLORS.white)
      .text(col.header, x, y + 4, { width: col.width - 7 });
    x += col.width;
  }
  y += 15;

  entries.forEach((entry, i) => {
    const rowY = y;
    if (i % 2 !== 0) doc.rect(startX, rowY, 505, 13).fill(COLORS.rowAlt);
    let cx = startX + 7;
    const cells = [
      formatDate(entry.calculatedAt),
      formatCo2(entry.totalCo2Kg),
      formatFactorSource(entry.factorSource),
    ];
    cols.forEach((col, j) => {
      doc.font(FONT.normal).fontSize(8).fillColor(COLORS.black)
        .text(cells[j] ?? '', cx, rowY + 3, { width: col.width - 7 });
      cx += col.width;
    });
    y += 13;
  });

  doc.y = y;
  doc.moveDown(0.3);
}


function drawFooter(doc: PDFKit.PDFDocument, data: SiteReportData): void {
  const pages = doc.bufferedPageRange();
  for (let i = 0; i < pages.count; i++) {
    doc.switchToPage(pages.start + i);

    // Factor source note at fixed position
    const source = data.kpis.factorSource;
    const noteText =
      source === 'base_carbone_api'
        ? "Les facteurs d'émission utilisés proviennent de la Base Carbone ADEME (data.ademe.fr)."
        : source === 'mixed'
          ? "Ce calcul utilise un mix de facteurs ADEME Base Carbone et de valeurs locales de référence."
          : "Les facteurs d'émission sont des valeurs de référence locales basées sur les données ADEME.";

    doc.rect(45, 748, 505, 1).fill(COLORS.border);
    doc.font(FONT.bold).fontSize(7).fillColor(COLORS.muted)
      .text("Note sur les facteurs d'émission", 45, 752, { width: 505, lineBreak: false });
    doc.font(FONT.normal).fontSize(7).fillColor(COLORS.muted)
      .text(noteText, 45, 761, { width: 505, lineBreak: false });

    // Page label
    doc.font(FONT.normal).fontSize(7).fillColor(COLORS.border)
      .text(
        `CapCarbon — ${data.site.name}`,
        45, 775, { width: 505, align: 'center', lineBreak: false },
      );
  }
}

// ─── Format helpers ────────────────────────────────────────────────────────

function formatCo2(kg: number): string {
  if (kg >= 1_000_000) return `${(kg / 1_000_000).toFixed(2)} Mt CO2e`;
  if (kg >= 1_000) return `${(kg / 1_000).toFixed(2)} t CO2e`;
  return `${kg.toFixed(1)} kg CO2e`;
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
