

'use client';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Invoice, CompanyProfile, Quotation, Proposal } from './types';
import { format } from 'date-fns';

const primaryColor = '#3F51B5';
const textColor = '#374151';
const lightTextColor = '#6B7280';
const headingFont = 'helvetica';
const bodyFont = 'helvetica';

function addHeader(doc: jsPDF, companyProfile: CompanyProfile, documentType: 'INVOICE' | 'QUOTATION' | 'PROPOSAL') {
  if (companyProfile.logo) {
    try {
      doc.addImage(companyProfile.logo, 'PNG', 20, 18, 24, 24);
    } catch (e) {
      console.error("Error adding logo to PDF:", e);
      doc.setFont(headingFont, 'bold');
      doc.setFontSize(20);
      doc.setTextColor(primaryColor);
      doc.text(companyProfile.name, 20, 25);
    }
  } else {
    doc.setFont(headingFont, 'bold');
    doc.setFontSize(20);
    doc.setTextColor(textColor);
    doc.text(companyProfile.name, 20, 25);
  }

  doc.setFont(headingFont, 'bold');
  doc.setFontSize(28);
  doc.setTextColor(primaryColor);
  doc.text(documentType, doc.internal.pageSize.getWidth() - 20, 30, { align: 'right' });
}

function addClientInfo(doc: jsPDF, companyProfile: CompanyProfile, client: { companyName: string; address?: string }) {
    const addressY = 60;
    doc.setFont(bodyFont, 'bold');
    doc.setFontSize(11);
    doc.setTextColor(lightTextColor);
    doc.text('FROM:', 20, addressY);
    doc.text('TO:', 110, addressY);

    doc.setFont(bodyFont, 'normal');
    doc.setFontSize(12);
    doc.setTextColor(textColor);

    const fromAddressLines = doc.splitTextToSize(companyProfile.details || companyProfile.name, 80);
    doc.text(fromAddressLines, 20, addressY + 7);
    
    const toAddress = `${client.companyName}\n${client.address || ''}`;
    const toAddressLines = doc.splitTextToSize(toAddress, 80);
    doc.text(toAddressLines, 110, addressY + 7);
}

function addFooter(doc: jsPDF, notes?: string, terms?: string) {
    const footerY = doc.internal.pageSize.getHeight() - 40;
    doc.setFont(bodyFont, 'bold');
    doc.setFontSize(10);
    doc.setTextColor(textColor);
    const termsTitle = terms ? 'Terms & Conditions' : 'Notes';
    doc.text(termsTitle, 20, footerY);

    doc.setFont(bodyFont, 'normal');
    doc.setFontSize(9);
    doc.setTextColor(lightTextColor);
    const footerText = terms || notes || 'Thank you for your business.';
    const notesLines = doc.splitTextToSize(footerText, 180);
    doc.text(notesLines, 20, footerY + 6);
}

function drawPageNumbers(doc: jsPDF) {
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(9);
        doc.setTextColor(lightTextColor);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.getWidth() / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    }
}

const CURRENCY_SYMBOLS: Record<string, string> = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    INR: '₹',
};

export const generateInvoicePdf = (invoice: Invoice, companyProfile: CompanyProfile): Blob => {
  const doc = new jsPDF();
  const currencySymbol = CURRENCY_SYMBOLS[invoice.currency] || '$';
  
  addHeader(doc, companyProfile, 'INVOICE');
  addClientInfo(doc, companyProfile, invoice.client);

  // --- Invoice Details ---
  const detailsY = 100;
  doc.setFont(bodyFont, 'normal');
  doc.setFontSize(10);
  doc.setTextColor(lightTextColor);
  doc.text('Invoice #', 20, detailsY);
  doc.text('Issue Date', 20, detailsY + 7);
  doc.text('Due Date', 20, detailsY + 14);

  doc.setFont(bodyFont, 'normal');
  doc.setTextColor(textColor);
  doc.text(invoice.invoiceNumber, 50, detailsY, { align: 'left' });
  doc.text(format(new Date(invoice.issueDate), 'MMM dd, yyyy'), 50, detailsY + 7, { align: 'left' });
  doc.text(format(new Date(invoice.dueDate), 'MMM dd, yyyy'), 50, detailsY + 14, { align: 'left' });


  // --- Items Table ---
  const tableStartY = detailsY + 25;
  const tableColumns = ["DESCRIPTION", "QTY", "UNIT PRICE", "TOTAL"];
  const tableRows: any[][] = invoice.items.map(item => [
    item.description,
    item.quantity,
    `${currencySymbol}${item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    `${currencySymbol}${(item.quantity * item.unitPrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  ]);

  autoTable(doc, {
    head: [tableColumns],
    body: tableRows,
    startY: tableStartY,
    theme: 'grid',
    headStyles: { fillColor: primaryColor, textColor: '#FFFFFF', fontStyle: 'bold', halign: 'left', fontSize: 10, cellPadding: { top: 3, right: 3, bottom: 3, left: 3 } },
    styles: { font: bodyFont, fontSize: 10, cellPadding: { top: 3, right: 3, bottom: 3, left: 3 }, lineWidth: 0.1, lineColor: '#D1D5DB' },
    columnStyles: { 0: { cellWidth: 95 }, 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' } }
  });

  // --- Totals Section ---
  const finalY = (doc as any).lastAutoTable.finalY;
  const totalsX = doc.internal.pageSize.getWidth() - 80;
  const valueX = doc.internal.pageSize.getWidth() - 20;
  let currentY = finalY + 15;

  const subtotal = invoice.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const taxRateInfo = companyProfile.taxRates?.find(t => t.id === invoice.taxId);
  const taxRate = taxRateInfo?.rate || 0;
  const totalTax = subtotal * (taxRate / 100);

  doc.setFont(bodyFont, 'normal');
  doc.setFontSize(10);
  doc.setTextColor(textColor);
  
  doc.text('Subtotal:', totalsX, currentY);
  doc.text(`${currencySymbol}${subtotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, valueX, currentY, { align: 'right' });
  currentY += 7;
  
  if (taxRate > 0 && taxRateInfo) {
    doc.text(`Tax (${taxRateInfo.name} ${taxRate}%):`, totalsX, currentY);
    doc.text(`${currencySymbol}${totalTax.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, valueX, currentY, { align: 'right' });
    currentY += 10;
  }

  doc.setFontSize(12);
  doc.setFont(bodyFont, 'bold');
  doc.text('Amount Due:', totalsX, currentY);
  doc.text(`${currencySymbol}${invoice.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, valueX, currentY, { align: 'right' });


  addFooter(doc, invoice.notes);
  drawPageNumbers(doc);

  return doc.output('blob');
};

export const generateQuotationPdf = (quotation: Quotation, companyProfile: CompanyProfile): Blob => {
  const doc = new jsPDF();
  const currencySymbol = CURRENCY_SYMBOLS[quotation.currency] || '$';

  addHeader(doc, companyProfile, 'QUOTATION');
  addClientInfo(doc, companyProfile, quotation.client);

  const detailsY = 100;
  doc.setFont(bodyFont, 'normal');
  doc.setFontSize(10);
  doc.setTextColor(lightTextColor);
  doc.text('Quotation #', 20, detailsY);
  doc.text('Issue Date', 20, detailsY + 7);
  doc.text('Valid Until', 20, detailsY + 14);

  doc.setFont(bodyFont, 'normal');
  doc.setTextColor(textColor);
  doc.text(quotation.quotationNumber, 50, detailsY, { align: 'left' });
  doc.text(format(new Date(quotation.issueDate), 'MMM dd, yyyy'), 50, detailsY + 7, { align: 'left' });
  doc.text(format(new Date(quotation.dueDate), 'MMM dd, yyyy'), 50, detailsY + 14, { align: 'left' });

  const tableStartY = detailsY + 25;
  const tableColumns = ["DESCRIPTION", "QTY", "UNIT PRICE", "TOTAL"];
  const tableRows: any[][] = quotation.items.map(item => [
    item.description,
    item.quantity,
    `${currencySymbol}${item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    `${currencySymbol}${(item.quantity * item.unitPrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  ]);

  autoTable(doc, {
    head: [tableColumns],
    body: tableRows,
    startY: tableStartY,
    theme: 'grid',
    headStyles: { fillColor: primaryColor, textColor: '#FFFFFF', fontStyle: 'bold', halign: 'left', fontSize: 10, cellPadding: { top: 3, right: 3, bottom: 3, left: 3 } },
    styles: { font: bodyFont, fontSize: 10, cellPadding: { top: 3, right: 3, bottom: 3, left: 3 }, lineWidth: 0.1, lineColor: '#D1D5DB' },
    columnStyles: { 0: { cellWidth: 95 }, 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' } }
  });

  const finalY = (doc as any).lastAutoTable.finalY;
  const totalsX = doc.internal.pageSize.getWidth() - 80;
  const valueX = doc.internal.pageSize.getWidth() - 20;
  let currentY = finalY + 15;

  doc.setFontSize(12);
  doc.setFont(bodyFont, 'bold');
  doc.text('Total:', totalsX, currentY);
  doc.text(`${currencySymbol}${quotation.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, valueX, currentY, { align: 'right' });

  addFooter(doc, quotation.notes);
  drawPageNumbers(doc);

  return doc.output('blob');
};

export const generateProposalPdf = (proposal: Proposal, companyProfile: CompanyProfile): Blob => {
  const doc = new jsPDF();
  const currencySymbol = CURRENCY_SYMBOLS[proposal.currency] || '$';

  addHeader(doc, companyProfile, 'PROPOSAL');
  addClientInfo(doc, companyProfile, proposal.client);

  let currentY = 100;
  doc.setFont(headingFont, 'bold');
  doc.setFontSize(16);
  doc.setTextColor(textColor);
  doc.text(proposal.title, 20, currentY);
  currentY += 10;

  doc.setFont(bodyFont, 'normal');
  doc.setFontSize(11);
  doc.setTextColor(lightTextColor);
  const summaryLines = doc.splitTextToSize(proposal.summary, doc.internal.pageSize.getWidth() - 40);
  doc.text(summaryLines, 20, currentY);
  currentY += summaryLines.length * 5 + 10;


  const tableStartY = currentY;
  const tableColumns = ["DESCRIPTION", "QTY", "UNIT PRICE", "TOTAL"];
  const tableRows: any[][] = proposal.items.map(item => [
    item.description,
    item.quantity,
    `${currencySymbol}${item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    `${currencySymbol}${(item.quantity * item.unitPrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  ]);

  autoTable(doc, {
    head: [tableColumns],
    body: tableRows,
    startY: tableStartY,
    theme: 'grid',
    headStyles: { fillColor: primaryColor, textColor: '#FFFFFF', fontStyle: 'bold', halign: 'left', fontSize: 10, cellPadding: { top: 3, right: 3, bottom: 3, left: 3 } },
    styles: { font: bodyFont, fontSize: 10, cellPadding: { top: 3, right: 3, bottom: 3, left: 3 }, lineWidth: 0.1, lineColor: '#D1D5DB' },
    columnStyles: { 0: { cellWidth: 95 }, 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' } }
  });

  const finalY = (doc as any).lastAutoTable.finalY;
  const totalsX = doc.internal.pageSize.getWidth() - 80;
  const valueX = doc.internal.pageSize.getWidth() - 20;
  let totalsY = finalY + 15;

  doc.setFontSize(12);
  doc.setFont(bodyFont, 'bold');
  doc.text('Total Value:', totalsX, totalsY);
  doc.text(`${currencySymbol}${proposal.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, valueX, totalsY, { align: 'right' });


  addFooter(doc, undefined, proposal.terms);
  drawPageNumbers(doc);

  return doc.output('blob');
};
