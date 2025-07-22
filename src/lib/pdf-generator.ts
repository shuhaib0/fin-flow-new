
'use client';
import React from 'react';
import type { Invoice } from './types';

// This function now accepts the PDF rendering library and the React component as arguments.
// It no longer contains any JSX.
export const generateInvoicePdf = async (
  invoice: Invoice,
  pdf: any,
  InvoicePDFDocument: React.ComponentType<{ invoice: Invoice }>
): Promise<Blob> => {
  const blob = await pdf(
    React.createElement(InvoicePDFDocument, { invoice })
  ).toBlob();
  
  if (!blob) {
    throw new Error('Failed to generate PDF blob.');
  }
  
  return blob;
};
