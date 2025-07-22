
'use client';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Invoice } from './types';
import { format } from 'date-fns';

export const generateInvoicePdf = (invoice: Invoice): Blob => {
  const doc = new jsPDF();
  
  // Colors
  const primaryColor = '#3F51B5';
  const headingColor = '#4A5568';
  const textColor = '#333333';

  // Fonts
  doc.setFont('helvetica', 'bold');
  
  // Header
  doc.setFontSize(24);
  doc.setTextColor(primaryColor);
  doc.text('Ailutions', 14, 22);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textColor);
  doc.text('123 Finance St, Moneyville, USA', 14, 30);
  doc.text('contact@ailutions.com', 14, 35);

  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(headingColor);
  doc.text('INVOICE', 200, 22, { align: 'right' });
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Invoice #: ${invoice.invoiceNumber}`, 200, 30, { align: 'right' });
  doc.text(`Issue Date: ${format(new Date(invoice.issueDate), 'PPP')}`, 200, 35, { align: 'right' });
  doc.text(`Due Date: ${format(new Date(invoice.dueDate), 'PPP')}`, 200, 40, { align: 'right' });

  // Bill To Section
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Bill To:', 14, 60);
  doc.setFont('helvetica', 'normal');
  doc.text(invoice.client.name, 14, 66);
  if (invoice.client.address) {
      doc.text(invoice.client.address, 14, 72);
  }
  doc.text(invoice.client.email, 14, 78);

  // Items Table
  const tableColumn = ["Description", "Quantity", "Unit Price", "Total"];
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
    startY: 85,
    theme: 'grid',
    headStyles: { fillColor: '#F5F5F5', textColor: headingColor, fontStyle: 'bold' },
    styles: { font: 'helvetica', fontSize: 10 },
    columnStyles: {
        0: { cellWidth: 90 },
        1: { halign: 'right', cellWidth: 20 },
        2: { halign: 'right', cellWidth: 30 },
        3: { halign: 'right', cellWidth: 30 },
    }
  });

  const finalY = (doc as any).lastAutoTable.finalY;

  // Totals
  const totalsX = 140;
  const totalsY = finalY + 10;
  doc.setFontSize(10);
  
  doc.text('Subtotal:', totalsX, totalsY, { align: 'right' });
  doc.text(`$${invoice.totalAmount.toFixed(2)}`, 200, totalsY, { align: 'right' });
  
  doc.text('Tax (0%):', totalsX, totalsY + 7, { align: 'right' });
  doc.text('$0.00', 200, totalsY + 7, { align: 'right' });
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Total:', totalsX, totalsY + 14, { align: 'right' });
  doc.text(`$${invoice.totalAmount.toFixed(2)}`, 200, totalsY + 14, { align: 'right' });


  // Notes
  if (invoice.notes) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text('Notes:', 14, finalY + 40);
      doc.text(invoice.notes, 14, finalY + 45, { maxWidth: 180 });
  }

  // Footer
  doc.setFontSize(8);
  doc.setTextColor('#A0AEC0'); // gray-500
  doc.text('Thank you for your business!', 105, 285, { align: 'center' });


  return doc.output('blob');
};

