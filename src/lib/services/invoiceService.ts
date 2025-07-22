
import { invoices as mockInvoices } from '@/lib/data';
import type { Invoice } from '@/lib/types';

// This is an "in-memory" data store.
// In a real app, this would be replaced with a database connection.
let invoices: Invoice[] = [...mockInvoices];
let nextId = invoices.length + 1;

export function getAllInvoices(): Invoice[] {
  // Return a copy to prevent direct mutation of the in-memory store
  return [...invoices].sort((a, b) => {
    // Sort by invoice number descending
    const numA = parseInt(a.invoiceNumber.split('-')[1]);
    const numB = parseInt(b.invoiceNumber.split('-')[1]);
    return numB - numA;
  });
}

export function addInvoice(invoiceData: Omit<Invoice, 'id' | 'invoiceNumber'>): Invoice {
  const newInvoiceNumber = `INV-${String(nextId).padStart(3, '0')}`;
  const newInvoice: Invoice = {
    ...invoiceData,
    id: newInvoiceNumber,
    invoiceNumber: newInvoiceNumber,
  };
  invoices.push(newInvoice);
  nextId++;
  
  return newInvoice;
}

export function getInvoiceById(id: string): Invoice | undefined {
  return invoices.find(invoice => invoice.id === id);
}

export function updateInvoice(id: string, updatedData: Partial<Omit<Invoice, 'id' | 'invoiceNumber'>>): Invoice | undefined {
    const invoiceIndex = invoices.findIndex(invoice => invoice.id === id);
    if (invoiceIndex === -1) {
        return undefined;
    }

    const currentInvoice = invoices[invoiceIndex];
    
    // We need to handle the client object carefully
    const client = updatedData.clientId ? 
      { ...currentInvoice.client, id: updatedData.clientId } : 
      currentInvoice.client;

    const updatedInvoice = {
        ...currentInvoice,
        ...updatedData,
        client, // use the potentially updated client
    };

    invoices[invoiceIndex] = updatedInvoice;
    return updatedInvoice;
}

export function deleteInvoice(id: string): boolean {
    const initialLength = invoices.length;
    invoices = invoices.filter(invoice => invoice.id !== id);
    return invoices.length < initialLength;
}
