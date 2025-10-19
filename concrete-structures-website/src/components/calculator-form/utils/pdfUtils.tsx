import jsPDF from 'jspdf'; // For PDF generation
import 'jspdf-autotable'; // For table support in jsPDF (if used; optional but included based on your code)

// CONFIG OPTIONS FOR PDF REPORT (moved from CalculatorForm.tsx)
const PDF_CONFIG = {
  MARGIN: 14,
  PAGE_WIDTH: 210,
  PAGE_HEIGHT: 297,
  
  // Colors from the design
  MAIN_HEADER_BG: '#2D3748', // Dark blue-gray
  MAIN_HEADER_TEXT: '#FFFFFF', // White
  SECTION_HEADER_TEXT: '#2D3748',
  LINE_COLOR: '#E2E8F0', // Light gray for separators
  LABEL_COLOR: '#718096', // Muted gray for small labels
  VALUE_COLOR: '#2D3748', // Dark text for values
  VALUE_RED: '#E53E3E', // Red for "No"
  VALUE_GREEN: '#38A169', // Green for "Yes"

  // Font Sizes
  H1_SIZE: 20,
  H2_SIZE: 14,
  BODY_SIZE: 11,
  LABEL_SIZE: 9,
  
  // Layout
  VALUE_X_POS: 100,
  LINE_SPACING: 7,
  SECTION_SPACING: 5,
};

// PdfWriter class (moved from CalculatorForm.tsx)
class PdfWriter {
  doc: jsPDF;
  y: number;

  constructor() {
    this.doc = new jsPDF();
    this.y = 0; // Start at 0 because the main header has no top margin
  }

  checkPageBreak(spaceNeeded: number) {
    if (this.y + spaceNeeded > PDF_CONFIG.PAGE_HEIGHT - PDF_CONFIG.MARGIN) {
      this.doc.addPage();
      this.y = PDF_CONFIG.MARGIN;
    }
  }

  // Main dark header bar
  writeMainHeader(text: string) {
    const headerHeight = 25;
    this.doc.setFillColor(PDF_CONFIG.MAIN_HEADER_BG);
    this.doc.rect(0, 0, PDF_CONFIG.PAGE_WIDTH, headerHeight, 'F');

    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(PDF_CONFIG.H1_SIZE);
    this.doc.setTextColor(PDF_CONFIG.MAIN_HEADER_TEXT);
    this.doc.text(text, PDF_CONFIG.PAGE_WIDTH / 2, headerHeight / 2, { align: 'center', baseline: 'middle' });
    
    this.y = headerHeight + 15;
  }

  // Two-column "Project Type" and "Total Cost" section
  writeTopSummary(leftLabel: string, leftValue: string, rightLabel: string, rightValue: string) {
    this.checkPageBreak(20);
    const valueY = this.y + 5;
    
    // Left side
    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(PDF_CONFIG.LABEL_SIZE);
    this.doc.setTextColor(PDF_CONFIG.LABEL_COLOR);
    this.doc.text(leftLabel, PDF_CONFIG.MARGIN, this.y);
    
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(PDF_CONFIG.H2_SIZE);
    this.doc.setTextColor(PDF_CONFIG.VALUE_COLOR);
    this.doc.text(leftValue, PDF_CONFIG.MARGIN, valueY);
    
    // Right side
    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(PDF_CONFIG.LABEL_SIZE);
    this.doc.setTextColor(PDF_CONFIG.LABEL_COLOR);
    this.doc.text(rightLabel, PDF_CONFIG.PAGE_WIDTH - PDF_CONFIG.MARGIN, this.y, { align: 'right' });
    
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(PDF_CONFIG.H2_SIZE);
    this.doc.setTextColor(PDF_CONFIG.VALUE_COLOR);
    this.doc.text(rightValue, PDF_CONFIG.PAGE_WIDTH - PDF_CONFIG.MARGIN, valueY, { align: 'right' });
    
    this.y = valueY + 15;
  }

  // Section header with a line underneath
  writeSectionHeader(text: string) {
    this.checkPageBreak(15);
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(PDF_CONFIG.H2_SIZE);
    this.doc.setTextColor(PDF_CONFIG.SECTION_HEADER_TEXT);
    this.doc.text(text, PDF_CONFIG.MARGIN, this.y);
    this.y += PDF_CONFIG.LINE_SPACING;

    this.doc.setDrawColor(PDF_CONFIG.LINE_COLOR);
    this.doc.line(PDF_CONFIG.MARGIN, this.y, PDF_CONFIG.PAGE_WIDTH - PDF_CONFIG.MARGIN, this.y);
    this.y += PDF_CONFIG.LINE_SPACING * 1.5;
  }

  // Key-value row with conditional coloring for "Yes"/"No"
  writeTwoColumnRow(label: string, value: string | number) {
    this.checkPageBreak(10);
    
    // Draw label
    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(PDF_CONFIG.BODY_SIZE);
    this.doc.setTextColor(PDF_CONFIG.VALUE_COLOR);
    this.doc.text(label, PDF_CONFIG.MARGIN, this.y);

    // --- Conditional Formatting for Value ---
    const valueStr = String(value);
    let valueColor = PDF_CONFIG.VALUE_COLOR;
    let valueFont = 'normal';

    if (valueStr.toLowerCase() === 'no') {
      valueColor = PDF_CONFIG.VALUE_RED;
      valueFont = 'bold';
    } else if (valueStr.toLowerCase() === 'yes') {
      valueColor = PDF_CONFIG.VALUE_GREEN;
      valueFont = 'bold';
    }
    
    this.doc.setFont('helvetica', valueFont);
    this.doc.setTextColor(valueColor);
    this.doc.text(valueStr, PDF_CONFIG.VALUE_X_POS, this.y);

    this.y += PDF_CONFIG.LINE_SPACING;
  }

  addSpacing(space: number) {
    this.y += space;
  }

  save(filename: string) {
    this.doc.save(filename);
  }
}

// Customer-facing report
const generateCustomerReport = (writer: PdfWriter, submittedData: any) => {
  writer.writeMainHeader('Customer Project Quote');

  writer.writeTopSummary(
    'Project Type',
    submittedData.projectType,
    'Estimated Total Cost',
    `$${submittedData.totalCost.toFixed(2)}`,
  );

  writer.writeSectionHeader('Project Geometry');
  submittedData.shapes.forEach((shape: any, i: number) => {
    const dims = shape.dimensions.map((d: any) => d.dimensionValue).join(' x ');
    writer.writeTwoColumnRow(`Shape #${i + 1}: ${shape.shape}`, `${dims} mm`);
  });
};

// Contractor-facing report (contains all technical details)
const generateContractorReport = (writer: PdfWriter, submittedData: any) => {
  writer.writeMainHeader('Contractor Project Report');

  writer.writeTopSummary(
    'Project Type',
    submittedData.projectType,
    'Total Cost',
    `$${submittedData.totalCost.toFixed(2)}`,
  );

  // --- Shape Details ---
  writer.writeSectionHeader('Shape Details');
  submittedData.shapes.forEach((shape: any, i: number) => {
    const dims = shape.dimensions.map((d: any) => d.dimensionValue).join(' x ');
    writer.writeTwoColumnRow(`Shape #${i + 1}`, shape.shape);
    writer.writeTwoColumnRow('Dimensions (mm)', dims);
  });
  writer.addSpacing(10);

  // --- Cosmetic Options ---
  writer.writeSectionHeader('Cosmetic Options');
  writer.writeTwoColumnRow('Coloured Concrete', submittedData.cosmeticOptions.colouredConcrete ? 'Yes' : 'No');
  writer.writeTwoColumnRow('Surface Finish', submittedData.cosmeticOptions.surfaceFinish || 'None');
  writer.addSpacing(10);

  // --- Slab Options ---
  writer.writeSectionHeader('Slab Options');
  writer.writeTwoColumnRow('Thickness', `${submittedData.slabOptions.slabThickness} mm`);
  writer.writeTwoColumnRow('Steel Reinforcement', submittedData.slabOptions.slabSteel ? 'Yes' : 'No');
  writer.writeTwoColumnRow('Pump Required', submittedData.slabOptions.slabPump ? 'Yes' : 'No');
  writer.writeTwoColumnRow('Concrete Spec', submittedData.slabOptions.concreteSpec || 'N/A');
  writer.addSpacing(10);

  // --- Poly Liner Options ---
  if (submittedData.polyLinerOptions.polyLiner) {
    writer.writeSectionHeader('Poly Liner Options');
    writer.writeTwoColumnRow('Enabled', 'Yes');
    writer.writeTwoColumnRow('Spec', submittedData.polyLinerOptions.polyLinerSpec || 'N/A');
    writer.addSpacing(10);
  }

  // --- Footings Options ---
  if (submittedData.footingsOptions.footingsRequired) {
    writer.writeSectionHeader('Footings Options');
    writer.writeTwoColumnRow('Required', 'Yes');
    writer.writeTwoColumnRow('Width', `${submittedData.footingsOptions.footingsWidth} mm`);
    writer.writeTwoColumnRow('Depth', `${submittedData.footingsOptions.footingsDepth} mm`);
    writer.writeTwoColumnRow('Steel', submittedData.footingsOptions.footingsSteel ? 'Yes' : 'No');
    writer.writeTwoColumnRow('Pump', submittedData.footingsOptions.pumpRequired ? 'Yes' : 'No');
    writer.writeTwoColumnRow('Concrete Spec', submittedData.footingsOptions.concreteSpec || 'N/A');
  }
};

// Main exported function (moved from CalculatorForm.tsx; now takes submittedData as param)
export const downloadReport = (submittedData: any, reportType: 'customer' | 'contractor') => {
  if (!submittedData) return;

  const writer = new PdfWriter();

  if (reportType === 'customer') {
    generateCustomerReport(writer, submittedData);
    writer.save('CustomerReport.pdf');
  } else {
    generateContractorReport(writer, submittedData);
    writer.save('ContractorReport.pdf');
  }
};