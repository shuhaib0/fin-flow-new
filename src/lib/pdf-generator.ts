
'use client';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Invoice, CompanyProfile } from './types';
import { format } from 'date-fns';

export const generateInvoicePdf = (invoice: Invoice, companyProfile: CompanyProfile): Blob => {
  const doc = new jsPDF();
  
  // Colors & Fonts
  const primaryColor = '#3F51B5'; // As seen in the table header
  const textColor = '#374151'; // A slightly darker gray for better readability
  const lightTextColor = '#6B7280';
  const headingFont = 'helvetica';
  const bodyFont = 'helvetica';

  // --- Header ---
  if (companyProfile.logo) {
    try {
      doc.addImage(companyProfile.logo, 'PNG', 20, 18, 24, 24);
    } catch (e) {
      console.error("Error adding logo to PDF:", e);
      // Fallback to text if image fails
      doc.setFont(headingFont, 'bold');
      doc.setFontSize(20);
      doc.setTextColor(primaryColor);
      doc.text(companyProfile.name, 20, 25);
    }
  } else {
    // Fallback to text if no logo
    doc.setFont(headingFont, 'bold');
    doc.setFontSize(20);
    doc.setTextColor(textColor);
    doc.text(companyProfile.name, 20, 25);
  }

  doc.setFont(headingFont, 'bold');
  doc.setFontSize(28);
  doc.setTextColor(primaryColor);
  doc.text('INVOICE', doc.internal.pageSize.getWidth() - 20, 30, { align: 'right' });


  // --- From/To Addresses ---
  const addressY = 60;
  doc.setFont(bodyFont, 'bold');
  doc.setFontSize(11);
  doc.setTextColor(lightTextColor);
  doc.text('FROM:', 20, addressY);
  doc.text('BILL TO:', 110, addressY);

  doc.setFont(bodyFont, 'normal');
  doc.setFontSize(12);
  doc.setTextColor(textColor);

  const fromAddressLines = doc.splitTextToSize(companyProfile.details || companyProfile.name, 80);
  doc.text(fromAddressLines, 20, addressY + 7);
  
  const toAddress = `${invoice.client.name}\n${invoice.client.address || ''}`;
  const toAddressLines = doc.splitTextToSize(toAddress, 80);
  doc.text(toAddressLines, 110, addressY + 7);


  // --- Invoice Details ---
  const detailsY = addressY + 35;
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
  const tableRows: any[][] = [];

  invoice.items.forEach(item => {
    const itemData = [
      item.description,
      item.quantity,
      `$${item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      `$${(item.quantity * item.unitPrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    ];
    tableRows.push(itemData);
  });

  autoTable(doc, {
    head: [tableColumns],
    body: tableRows,
    startY: tableStartY,
    theme: 'grid',
    headStyles: { 
        fillColor: primaryColor, 
        textColor: '#FFFFFF', 
        fontStyle: 'bold',
        halign: 'left',
        fontSize: 10,
        cellPadding: { top: 3, right: 3, bottom: 3, left: 3 },
    },
    styles: { 
        font: bodyFont, 
        fontSize: 10,
        cellPadding: { top: 3, right: 3, bottom: 3, left: 3 },
        lineWidth: 0.1,
        lineColor: '#D1D5DB' // Gray-300
    },
    columnStyles: {
        0: { cellWidth: 95 },
        1: { halign: 'right' },
        2: { halign: 'right' },
        3: { halign: 'right' },
    },
    didDrawPage: (data) => {
        // Footer on each page
        doc.setFontSize(9);
        doc.setTextColor(lightTextColor);
        const pageCount = doc.getNumberOfPages();
        doc.text(`Page ${data.pageNumber} of ${pageCount}`, doc.internal.pageSize.getWidth() / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    }
  });


  // --- Totals Section ---
  const finalY = (doc as any).lastAutoTable.finalY;
  const totalsX = doc.internal.pageSize.getWidth() - 80;
  const valueX = doc.internal.pageSize.getWidth() - 20;
  let currentY = finalY + 15;

  doc.setFont(bodyFont, 'normal');
  doc.setFontSize(10);
  doc.setTextColor(textColor);
  
  doc.text('Subtotal:', totalsX, currentY);
  doc.text(`$${invoice.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, valueX, currentY, { align: 'right' });
  currentY += 7;
  
  doc.text('Tax (0%):', totalsX, currentY);
  doc.text('$0.00', valueX, currentY, { align: 'right' });
  currentY += 7;
  
  // --- Footer & Notes ---
  const footerY = doc.internal.pageSize.getHeight() - 30;
  doc.setFont(bodyFont, 'bold');
  doc.setFontSize(10);
  doc.setTextColor(textColor);
  doc.text('Terms & Conditions', 20, footerY);

  doc.setFont(bodyFont, 'normal');
  doc.setFontSize(9);
  doc.setTextColor(lightTextColor);
  const notes = invoice.notes || 'Payment is due within 30 days. Thank you for your business.';
  const notesLines = doc.splitTextToSize(notes, 180);
  doc.text(notesLines, 20, footerY + 6);


  return doc.output('blob');
};
