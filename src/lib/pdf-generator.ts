
'use client';
import React from 'react';
import type { Invoice } from './types';

export const generateInvoicePdf = async (invoice: Invoice): Promise<Blob> => {
  // Dynamically import dependencies only on the client-side
  const { pdf } = await import('@react-pdf/renderer');
  const { InvoicePDFDocument } = await import('@/components/invoices/invoice-pdf');

  const blob = await pdf(
    <InvoicePDFDocument invoice={invoice} />
  ).toBlob();
  
  if (!blob) {
    throw new Error('Failed to generate PDF blob.');
  }
  
  return blob;
};
