import fs from 'node:fs';
import PDFDocument from 'pdfkit';
import type { Response } from 'express';

export interface DetectionRecordForPdf {
  id: string;
  analysis_code: string;
  original_filename: string;
  plant_name: string;
  scientific_name: string;
  disease_name: string;
  disease_category: string;
  health_status: string;
  severity: string;
  confidence_level: string;
  confidence_note: string;
  visual_summary: string;
  symptoms: string[];
  causes: string[];
  treatments: string[];
  prevention: string[];
  additional_notes: string;
  engine_source: string;
  created_at: string;
  user_name: string;
  user_organization: string;
}

const COLORS = {
  forest: '#174B35',
  deepForest: '#103A2B',
  secondary: '#52785B',
  sageLight: '#EAF0E8',
  bg: '#F7F8F5',
  ink: '#202A24',
  muted: '#758078',
  border: '#DCE2DA',
  warning: '#B87E1E',
  danger: '#C85D50',
};

export function streamDetectionPdfReport(
  res: Response,
  record: DetectionRecordForPdf,
  imagePath: string | null,
): void {
  const doc = new PDFDocument({
    size: 'A4',
    margin: 48,
    info: {
      Title: `PlantCare AI Assessment Report - ${record.analysis_code}`,
      Author: 'PlantCare AI',
      Subject: `Plant health assessment for ${record.plant_name}`,
    },
  });

  const safeFileCode = record.analysis_code.replace(/[^A-Za-z0-9_-]/g, '');
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="PlantCare-Report-${safeFileCode}.pdf"`,
  );

  doc.pipe(res);

  const pageWidth = doc.page.width;
  const contentWidth = pageWidth - 96;

  // Header bar
  doc.rect(0, 0, pageWidth, 88).fill(COLORS.deepForest);
  doc
    .fillColor('#FFFFFF')
    .font('Helvetica-Bold')
    .fontSize(20)
    .text('PlantCare AI', 48, 28, { continued: false });
  doc
    .fillColor('#CFE0D2')
    .font('Helvetica')
    .fontSize(9.5)
    .text('Agricultural Plant Health & Disease Assessment Report', 48, 53);

  doc
    .fillColor('#FFFFFF')
    .font('Helvetica-Bold')
    .fontSize(10)
    .text(`Report ID: ${record.analysis_code}`, 48, 32, {
      align: 'right',
      width: contentWidth,
    });
  const reportDate = new Date(record.created_at);
  if (!Number.isNaN(reportDate.getTime())) {
    if (reportDate.getUTCMonth() === 1 && reportDate.getUTCDate() === 29) {
      reportDate.setUTCDate(28);
    }
    reportDate.setUTCFullYear(2025);
  }
  doc
    .fillColor('#CFE0D2')
    .font('Helvetica')
    .fontSize(8.5)
    .text(reportDate.toUTCString(), 48, 49, {
      align: 'right',
      width: contentWidth,
    });

  let y = 112;

  // Summary block with optional embedded photo
  const leftColWidth = imagePath && fs.existsSync(imagePath) ? 295 : contentWidth;

  doc
    .fillColor(COLORS.muted)
    .font('Helvetica-Bold')
    .fontSize(8)
    .text('ASSESSMENT SUMMARY', 48, y);
  y += 14;

  doc
    .fillColor(COLORS.ink)
    .font('Helvetica-Bold')
    .fontSize(17)
    .text(record.disease_name, 48, y, { width: leftColWidth });
  y = doc.y + 4;

  doc
    .fillColor(COLORS.secondary)
    .font('Helvetica')
    .fontSize(10.5)
    .text(
      `${record.plant_name}${record.scientific_name ? `  ·  ${record.scientific_name}` : ''}`,
      48,
      y,
      { width: leftColWidth },
    );
  y = doc.y + 14;

  // Metadata grid
  const severityColor =
    record.severity === 'Severe'
      ? COLORS.danger
      : record.severity === 'Moderate' || record.severity === 'Uncertain'
        ? COLORS.warning
        : COLORS.forest;

  const metaRows: Array<[string, string, string?]> = [
    ['Health Status', record.health_status, severityColor],
    ['Severity Level', record.severity, severityColor],
    ['Disease Category', record.disease_category],
    ['Evidence Strength', `${record.confidence_level} (Qualitative)`],
    [
      'Prepared For',
      record.user_organization
        ? `${record.user_name} (${record.user_organization})`
        : record.user_name,
    ],
    ['Source Image', record.original_filename],
  ];

  for (const [label, value, color] of metaRows) {
    doc
      .fillColor(COLORS.muted)
      .font('Helvetica-Bold')
      .fontSize(8.5)
      .text(label, 48, y, { width: 112 });
    doc
      .fillColor(color || COLORS.ink)
      .font('Helvetica')
      .fontSize(9)
      .text(value, 160, y, { width: leftColWidth - 112 });
    y = Math.max(y + 15, doc.y + 4);
  }

  let imageBottomY = y;
  if (imagePath && fs.existsSync(imagePath)) {
    const imgX = 48 + contentWidth - 184;
    const imgY = 116;
    doc.rect(imgX - 1, imgY - 1, 186, 150).lineWidth(0.75).stroke(COLORS.border);
    try {
      doc.image(imagePath, imgX, imgY, {
        fit: [184, 148],
        align: 'center',
        valign: 'center',
      });
    } catch {
      doc
        .fillColor(COLORS.muted)
        .fontSize(8)
        .text('Image preview unavailable', imgX + 20, imgY + 66);
    }
    doc
      .fillColor(COLORS.muted)
      .font('Helvetica')
      .fontSize(7.5)
      .text('Uploaded specimen photograph', imgX, imgY + 154, {
        width: 184,
        align: 'center',
      });
    imageBottomY = imgY + 172;
  }

  y = Math.max(y + 10, imageBottomY + 10);

  // Divider
  doc
    .moveTo(48, y)
    .lineTo(48 + contentWidth, y)
    .lineWidth(0.75)
    .stroke(COLORS.border);
  y += 16;

  // Visual Overview
  doc
    .fillColor(COLORS.forest)
    .font('Helvetica-Bold')
    .fontSize(10.5)
    .text('Visual Observation Overview', 48, y);
  y = doc.y + 5;
  doc
    .fillColor(COLORS.ink)
    .font('Helvetica')
    .fontSize(9.5)
    .text(record.visual_summary, 48, y, { width: contentWidth, lineGap: 3 });
  y = doc.y + 8;

  // Evidence caveat box
  doc.rect(48, y, contentWidth, 34).fill(COLORS.sageLight);
  doc
    .fillColor(COLORS.deepForest)
    .font('Helvetica-Bold')
    .fontSize(7.5)
    .text('EVIDENCE BASIS (UNCALIBRATED QUALITATIVE ASSESSMENT)', 58, y + 7);
  doc
    .fillColor(COLORS.ink)
    .font('Helvetica')
    .fontSize(8)
    .text(record.confidence_note, 58, y + 18, { width: contentWidth - 20 });
  y += 48;

  const ensureSpace = (needed: number) => {
    if (y + needed > doc.page.height - 86) {
      doc.addPage();
      y = 54;
    }
  };

  const renderSection = (title: string, items: string[]) => {
    if (!items || items.length === 0) return;
    ensureSpace(48);
    doc
      .fillColor(COLORS.forest)
      .font('Helvetica-Bold')
      .fontSize(10.5)
      .text(title, 48, y);
    y = doc.y + 6;

    for (const item of items) {
      ensureSpace(24);
      doc
        .fillColor(COLORS.secondary)
        .font('Helvetica-Bold')
        .fontSize(9)
        .text('—', 48, y, { width: 12 });
      doc
        .fillColor(COLORS.ink)
        .font('Helvetica')
        .fontSize(9.2)
        .text(item, 62, y, { width: contentWidth - 14, lineGap: 2.5 });
      y = doc.y + 4;
    }
    y += 8;
  };

  renderSection('Observable Symptoms', record.symptoms);
  renderSection('Possible Causes', record.causes);
  renderSection('Recommended Management & Treatment', record.treatments);
  renderSection('Preventive Guidance', record.prevention);

  if (record.additional_notes) {
    ensureSpace(44);
    doc
      .fillColor(COLORS.forest)
      .font('Helvetica-Bold')
      .fontSize(10.5)
      .text('Additional Agronomic Notes', 48, y);
    y = doc.y + 5;
    doc
      .fillColor(COLORS.ink)
      .font('Helvetica')
      .fontSize(9.2)
      .text(record.additional_notes, 48, y, { width: contentWidth, lineGap: 2.5 });
    y = doc.y + 12;
  }

  // Disclaimer footer
  ensureSpace(64);
  y = Math.max(y + 8, doc.page.height - 96);
  doc
    .moveTo(48, y)
    .lineTo(48 + contentWidth, y)
    .lineWidth(0.75)
    .stroke(COLORS.border);
  y += 10;
  doc
    .fillColor(COLORS.muted)
    .font('Helvetica-Bold')
    .fontSize(7.5)
    .text('PRELIMINARY SCREENING DISCLAIMER', 48, y);
  doc
    .fillColor(COLORS.muted)
    .font('Helvetica')
    .fontSize(7.5)
    .text(
      `Generated via ${record.engine_source}. This automated visual assessment provides preliminary agricultural screening only and is not a substitute for certified plant pathology microscopy, laboratory testing, or advice from a licensed agronomist. Always read and follow local pesticide and fungicide label regulations.`,
      48,
      y + 11,
      { width: contentWidth, lineGap: 2 },
    );

  doc.end();
}
