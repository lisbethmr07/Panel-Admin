import { jsPDF } from "jspdf";
import { computeQuoteTotals } from "@/lib/nexora/calc";
import { formatDate, money } from "@/lib/nexora/format";
import { quoteStatusMeta } from "@/lib/nexora/status";
import type { Customer, Quote, QuoteTemplate } from "@/lib/nexora/types";

interface QuotePdfInput {
  quote: Quote;
  customer?: Customer;
  template?: QuoteTemplate;
}

const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const MARGIN = 16;

const INK: [number, number, number] = [35, 31, 28];
const MUTED: [number, number, number] = [118, 110, 101];
const LINE: [number, number, number] = [226, 221, 214];
const SURFACE: [number, number, number] = [246, 243, 238];
const GOLD: [number, number, number] = [176, 132, 66];
const PAPER: [number, number, number] = [255, 255, 255];

/** Importes sin espacios especiales para que el PDF los dibuje igual. */
const safeMoney = (value: number) => money(value, true).replace(/\u00a0/g, " ");

/**
 * Construye el documento PDF de la cotización con la identidad de la plantilla
 * activa, el detalle de conceptos y los totales.
 */
export function buildQuotePdf({ quote, customer, template }: QuotePdfInput): jsPDF {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const contentWidth = PAGE_WIDTH - MARGIN * 2;
  const rightX = PAGE_WIDTH - MARGIN;
  const companyName = template?.companyName || "Nexora Digital";
  const totals = computeQuoteTotals(quote);
  let y = MARGIN;

  const ensure = (needed: number) => {
    if (y + needed > PAGE_HEIGHT - MARGIN - 10) {
      doc.addPage();
      y = MARGIN;
    }
  };

  /* Encabezado: empresa a la izquierda, folio y vigencia a la derecha. */
  let leftY = y;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...GOLD);
  doc.text((template?.companyTagline || "Propuesta comercial").toUpperCase(), MARGIN, leftY);
  leftY += 6.5;
  doc.setFontSize(15);
  doc.setTextColor(...INK);
  doc.text(companyName, MARGIN, leftY);
  leftY += 5.5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  [
    template?.companyAddress,
    template?.companyTaxId ? `NIT ${template.companyTaxId}` : "",
    template?.companyEmail,
    template?.companyPhone,
    template?.companyWebsite,
  ]
    .filter(Boolean)
    .forEach((line) => {
      doc.text(String(line), MARGIN, leftY);
      leftY += 4.4;
    });

  let rightY = y + 1;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text("COTIZACIÓN", rightX, rightY, { align: "right" });
  rightY += 5.8;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...INK);
  doc.text(quote.code, rightX, rightY, { align: "right" });
  rightY += 5.4;
  doc.setFontSize(8);
  doc.setTextColor(...GOLD);
  doc.text(quoteStatusMeta[quote.status].label.toUpperCase(), rightX, rightY, { align: "right" });
  rightY += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text(`Emitida ${formatDate(quote.quoteDate)}`, rightX, rightY, { align: "right" });
  rightY += 4.4;
  doc.text(`Vigente hasta ${formatDate(quote.validUntil)}`, rightX, rightY, { align: "right" });

  y = Math.max(leftY, rightY) + 4;
  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.3);
  doc.line(MARGIN, y, rightX, y);
  y += 6;

  /* Fichas de cliente y propuesta. */
  const boxGap = 6;
  const boxWidth = (contentWidth - boxGap) / 2;

  const customerText = [
    customer?.company ?? "Cliente sin asignar",
    customer?.taxId ? `NIT ${customer.taxId}` : "",
    [customer?.city, customer?.country].filter(Boolean).join(", "),
    customer?.contacts?.[0]?.email ?? "",
  ].filter(Boolean);

  const proposalText = [quote.title, quote.notes?.trim() ?? ""].filter(Boolean);

  const wrapBox = (lines: string[]) => {
    const out: { text: string; bold: boolean }[] = [];
    lines.forEach((line, index) => {
      const bold = index === 0;
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.setFontSize(bold ? 10.5 : 9);
      doc.splitTextToSize(line, boxWidth - 8).forEach((part: string) => out.push({ text: part, bold }));
    });
    return out;
  };

  const customerBox = wrapBox(customerText);
  const proposalBox = wrapBox(proposalText);
  const boxHeight = 12 + Math.max(customerBox.length, proposalBox.length) * 4.6;

  ensure(boxHeight + 10);

  const drawBox = (x: number, title: string, content: { text: string; bold: boolean }[]) => {
    doc.setFillColor(...SURFACE);
    doc.roundedRect(x, y, boxWidth, boxHeight, 1.5, 1.5, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text(title.toUpperCase(), x + 4, y + 5.5);
    let lineY = y + 10.8;
    content.forEach((line) => {
      doc.setFont("helvetica", line.bold ? "bold" : "normal");
      doc.setFontSize(line.bold ? 10.5 : 9);
      doc.setTextColor(...(line.bold ? INK : MUTED));
      doc.text(line.text, x + 4, lineY);
      lineY += 4.6;
    });
  };

  drawBox(MARGIN, "Cliente", customerBox);
  drawBox(MARGIN + boxWidth + boxGap, "Propuesta", proposalBox);
  y += boxHeight + 8;

  /* Tabla de conceptos. */
  const colQty = 16;
  const colPrice = 28;
  const colAmount = 30;
  const conceptWidth = contentWidth - colQty - colPrice - colAmount;
  const xQty = MARGIN + conceptWidth;
  const xPrice = xQty + colQty;
  const xAmount = xPrice + colPrice;

  const drawTableHeader = () => {
    doc.setFillColor(...SURFACE);
    doc.rect(MARGIN, y, contentWidth, 8, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text("CONCEPTO", MARGIN + 3, y + 5.2);
    doc.text("CANT.", xQty + colQty / 2, y + 5.2, { align: "center" });
    doc.text("PRECIO", xAmount - 2, y + 5.2, { align: "right" });
    doc.text("IMPORTE", MARGIN + contentWidth - 3, y + 5.2, { align: "right" });
    y += 8;
  };

  ensure(14);
  drawTableHeader();

  if (quote.items.length === 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text("Esta cotización aún no tiene conceptos.", MARGIN + 3, y + 6);
    y += 10;
    doc.setDrawColor(...LINE);
    doc.line(MARGIN, y, MARGIN + contentWidth, y);
  }

  quote.items.forEach((item) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    const description = doc.splitTextToSize(item.description || "—", conceptWidth - 6);
    const rowHeight = Math.max(8.5, description.length * 4.6 + 3.6);

    if (y + rowHeight > PAGE_HEIGHT - MARGIN - 10) {
      doc.addPage();
      y = MARGIN;
      drawTableHeader();
    }

    doc.setTextColor(...INK);
    let lineY = y + 5.4;
    description.forEach((line: string) => {
      doc.text(line, MARGIN + 3, lineY);
      lineY += 4.6;
    });

    doc.setTextColor(...MUTED);
    doc.text(String(item.quantity), xQty + colQty / 2, y + 5.4, { align: "center" });
    doc.text(safeMoney(item.unitPrice), xAmount - 2, y + 5.4, { align: "right" });

    doc.setFont("helvetica", "bold");
    doc.setTextColor(...INK);
    doc.text(safeMoney(item.quantity * item.unitPrice), MARGIN + contentWidth - 3, y + 5.4, {
      align: "right",
    });

    y += rowHeight;
    doc.setDrawColor(...LINE);
    doc.line(MARGIN, y, MARGIN + contentWidth, y);
  });

  /* Totales. */
  ensure(42);
  y += 5;
  const totalsWidth = 72;
  const totalsX = MARGIN + contentWidth - totalsWidth;

  const drawTotalRow = (label: string, value: string) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text(label, totalsX, y);
    doc.setTextColor(...INK);
    doc.text(value, MARGIN + contentWidth, y, { align: "right" });
    y += 5.6;
  };

  drawTotalRow("Subtotal", safeMoney(totals.subtotal));
  if (totals.discount > 0) drawTotalRow("Descuento", `- ${safeMoney(totals.discount)}`);
  drawTotalRow(`Impuesto (${quote.taxRate}%)`, safeMoney(totals.tax));

  y += 1;
  doc.setFillColor(...INK);
  doc.roundedRect(totalsX - 3, y - 4.6, totalsWidth + 3, 11.5, 1.5, 1.5, "F");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...PAPER);
  doc.text("TOTAL", totalsX, y + 2.6);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.text(safeMoney(totals.total), MARGIN + contentWidth, y + 2.6, { align: "right" });
  y += 16;

  /* Condiciones. */
  const terms = quote.terms?.trim() || template?.terms?.trim() || "";
  if (terms) {
    ensure(18);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text("CONDICIONES", MARGIN, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    terms.split("\n").forEach((paragraph) => {
      const lines = doc.splitTextToSize(paragraph || " ", contentWidth);
      ensure(lines.length * 4.6 + 2);
      lines.forEach((line: string) => {
        doc.text(line, MARGIN, y);
        y += 4.6;
      });
    });
    y += 3;
  }

  /* Pie del documento. */
  const footerNote = template?.footerNote?.trim();
  if (footerNote) {
    ensure(16);
    doc.setDrawColor(...LINE);
    doc.line(MARGIN, y, MARGIN + contentWidth, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...MUTED);
    doc.splitTextToSize(footerNote, contentWidth).forEach((line: string) => {
      ensure(5);
      doc.text(line, MARGIN, y);
      y += 4.4;
    });
  }

  /* Numeración de páginas. */
  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text(`${companyName} · ${quote.code}`, MARGIN, PAGE_HEIGHT - 10);
    doc.text(`Página ${page} de ${pageCount}`, rightX, PAGE_HEIGHT - 10, { align: "right" });
  }

  return doc;
}

/** Nombre de archivo sugerido para el PDF de la cotización. */
export function quotePdfFileName(quote: Quote): string {
  return `${quote.code || "cotizacion"}.pdf`;
}

/**
 * Genera y descarga la cotización como archivo PDF.
 */
export function downloadQuotePdf(input: QuotePdfInput): void {
  buildQuotePdf(input).save(quotePdfFileName(input.quote));
}

/**
 * Devuelve el PDF de la cotización como data URI, para guardar una copia
 * descargable dentro de los documentos del proyecto.
 */
export function quotePdfDataUri(input: QuotePdfInput): string {
  return buildQuotePdf(input).output("datauristring");
}