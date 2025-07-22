
'use client';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Invoice } from './types';
import { format } from 'date-fns';

export const generateInvoicePdf = (invoice: Invoice): Blob => {
  const doc = new jsPDF();
  
  // Colors
  const primaryColor = '#3F51B5'; // Indigo
  const secondaryColor = '#4DB6AC'; // Teal
  const headingColor = '#2d3748'; // Gray-800
  const textColor = '#4a5568'; // Gray-600
  const backgroundColor = '#f7fafc'; // Gray-100

  // Header
  doc.setFillColor(primaryColor);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 40, 'F');
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor('#FFFFFF');
  doc.text('Ailutions', 20, 25);

  // Invoice Title
  doc.setFontSize(28);
  doc.text('INVOICE', doc.internal.pageSize.getWidth() - 20, 25, { align: 'right' });

  // Bill To & Invoice Details
  doc.setFontSize(10);
  doc.setTextColor(textColor);

  // Bill To
  doc.setFont('helvetica', 'bold');
  doc.text('BILL TO', 20, 55);
  doc.setFont('helvetica', 'normal');
  doc.text(invoice.client.name, 20, 62);
  if (invoice.client.address) {
    const addressLines = doc.splitTextToSize(invoice.client.address, 60);
    doc.text(addressLines, 20, 68);
  }
  doc.text(invoice.client.email, 20, 80);

  // Invoice Details
  const detailsX = doc.internal.pageSize.getWidth() - 20;
  doc.setFont('helvetica', 'bold');
  doc.text('INVOICE #', detailsX, 55, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.text(invoice.invoiceNumber, detailsX, 62, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.text('ISSUE DATE', detailsX, 69, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.text(format(new Date(invoice.issueDate), 'MMM dd, yyyy'), detailsX, 76, { align: 'right' });
  
  doc.setFont('helvetica', 'bold');
  doc.text('DUE DATE', detailsX, 83, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.text(format(new Date(invoice.dueDate), 'MMM dd, yyyy'), detailsX, 90, { align: 'right' });

  // Items Table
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
    startY: 100,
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
