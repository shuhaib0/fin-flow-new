
'use client';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Invoice, CompanyProfile } from './types';
import { format } from 'date-fns';

export const generateInvoicePdf = (invoice: Invoice, companyProfile: CompanyProfile): Blob => {
  const doc = new jsPDF();
  
  // Colors
  const primaryColor = '#3F51B5'; // Indigo
  const textColor = '#4a5568'; // Gray-600

  // Header with Company Logo
  if (companyProfile.logo) {
    try {
      doc.addImage(companyProfile.logo, 'PNG', 15, 12, 24, 24);
    } catch (e) {
      console.error("Error adding logo to PDF:", e);
      // Fallback to text if image fails
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(primaryColor);
      doc.text(companyProfile.name, 20, 25);
    }
  } else {
    // Fallback to text if no logo
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(primaryColor);
    doc.text(companyProfile.name, 20, 25);
  }

  // Invoice Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.setTextColor(textColor);
  doc.text('INVOICE', doc.internal.pageSize.getWidth() - 20, 25, { align: 'right' });


  // From/To addresses
  const fromX = 20;
  const toX = doc.internal.pageSize.getWidth() / 2 + 10;
  const addressY = 55;

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(textColor);
  doc.text('FROM:', fromX, addressY);
  doc.setFont('helvetica', 'normal');
  doc.text(companyProfile.name, fromX, addressY + 7);
  if (companyProfile.details) {
    const fromAddressLines = doc.splitTextToSize(companyProfile.details, 80);
    doc.text(fromAddressLines, fromX, addressY + 14);
  }
  
  doc.setFont('helvetica', 'bold');
  doc.text('BILL TO:', toX, addressY);
  doc.setFont('helvetica', 'normal');
  doc.text(invoice.client.name, toX, addressY + 7);
  if (invoice.client.address) {
    const toAddressLines = doc.splitTextToSize(invoice.client.address, 80);
    doc.text(toAddressLines, toX, addressY + 14);
  }


  // Invoice Details Table
  const detailsStartY = addressY + 40;
  autoTable(doc, {
    body: [
      ['Invoice #', invoice.invoiceNumber],
      ['Issue Date', format(new Date(invoice.issueDate), 'MMM dd, yyyy')],
      ['Due Date', format(new Date(invoice.dueDate), 'MMM dd, yyyy')],
    ],
    startY: detailsStartY,
    theme: 'plain',
    styles: { fontSize: 10, cellPadding: 1.5 },
    columnStyles: { 0: { fontStyle: 'bold' } },
  });


  // Items Table
  const itemsStartY = (doc as any).lastAutoTable.finalY + 10;
  const tableColumn = ["DESCRIPTION", "QTY", "UNIT PRICE", "TOTAL"];
  const tableRows: any[][] = [];

  invoice.items.forEach(item => {
    const itemData = [
      item.description,
      item.quantity,
      `$${item.unitPrice.toFixed(2)}`,
      `$${(item.quantity * item.unitPrice).toFixed(2)}`
    ];
    tableRows.push(itemData);
  });

  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: itemsStartY,
    theme: 'grid',
    headStyles: { 
        fillColor: primaryColor, 
        textColor: '#FFFFFF', 
        fontStyle: 'bold',
        halign: 'center'
    },
    styles: { 
        font: 'helvetica', 
        fontSize: 10,
        cellPadding: 3,
    },
    columnStyles: {
        0: { cellWidth: 90 },
        1: { halign: 'right' },
        2: { halign: 'right' },
        3: { halign: 'right' },
    },
    didDrawPage: (data) => {
        // Footer on each page
        doc.setFontSize(8);
        doc.setTextColor(textColor);
        doc.text('Thank you for your business!', doc.internal.pageSize.getWidth() / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    }
  });

  const finalY = (doc as any).lastAutoTable.finalY;

  // Totals Section
  const totalsX = doc.internal.pageSize.getWidth() - 70;
  const valueX = doc.internal.pageSize.getWidth() - 20;
  let currentY = finalY + 10;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  
  doc.text('Subtotal:', totalsX, currentY);
  doc.text(`$${invoice.totalAmount.toFixed(2)}`, valueX, currentY, { align: 'right' });
  currentY += 7;
  
  doc.text('Tax (0%):', totalsX, currentY);
  doc.text('$0.00', valueX, currentY, { align: 'right' });
  currentY += 7;
  
  doc.setDrawColor(textColor);
  doc.line(totalsX - 5, currentY, valueX, currentY);
  currentY += 5;
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('TOTAL:', totalsX, currentY);
  doc.text(`$${invoice.totalAmount.toFixed(2)}`, valueX, currentY, { align: 'right' });

  // Notes
  if (invoice.notes) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(textColor);
      doc.text('Notes', 20, finalY + 15);
      const notesLines = doc.splitTextToSize(invoice.notes, 100);
      doc.text(notesLines, 20, finalY + 21);
  }

  return doc.output('blob');
};
