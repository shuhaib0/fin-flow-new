import type { Client, Invoice, Transaction } from './types';

export const clients: Client[] = [
  { id: '1', name: 'Innovate Inc.', contactPerson: 'John Doe', email: 'john.doe@innovate.com', status: 'active' },
  { id: '2', name: 'Solutions Co.', contactPerson: 'Jane Smith', email: 'jane.smith@solutions.com', status: 'active' },
  { id: '3', name: 'Synergy Corp.', contactPerson: 'Peter Jones', email: 'peter.jones@synergy.com', status: 'inactive' },
  { id: '4', name: 'Quantum Leap', contactPerson: 'Mary Johnson', email: 'mary.j@quantum.com', status: 'active' },
  { id: '5', name: 'Apex Solutions', contactPerson: 'David Williams', email: 'david.w@apex.com', status: 'active' },
];

export const invoices: Invoice[] = [
  {
    id: 'INV-001',
    client: { id: '1', name: 'Innovate Inc.' },
    items: [{ description: 'Consulting Services', quantity: 10, unitPrice: 150 }],
    totalAmount: 1500,
    status: 'paid',
    issueDate: '2023-10-01',
    dueDate: '2023-10-31',
  },
  {
    id: 'INV-002',
    client: { id: '2', name: 'Solutions Co.' },
    items: [
      { description: 'Software Development', quantity: 20, unitPrice: 120 },
      { description: 'Cloud Hosting', quantity: 1, unitPrice: 50 },
    ],
    totalAmount: 2450,
    status: 'sent',
    issueDate: '2023-10-15',
    dueDate: '2023-11-15',
  },
  {
    id: 'INV-003',
    client: { id: '4', name: 'Quantum Leap' },
    items: [{ description: 'Marketing Campaign', quantity: 1, unitPrice: 3000 }],
    totalAmount: 3000,
    status: 'draft',
    issueDate: '2023-11-01',
    dueDate: '2023-12-01',
  },
    {
    id: 'INV-004',
    client: { id: '1', name: 'Innovate Inc.' },
    items: [{ description: 'Website Maintenance', quantity: 1, unitPrice: 500 }],
    totalAmount: 500,
    status: 'paid',
    issueDate: '2023-11-05',
    dueDate: '2023-11-20',
  },
];

export const transactions: Transaction[] = [
  { id: '1', type: 'income', amount: 1500, category: 'Consulting', vendor: 'Innovate Inc.', date: '2023-10-15', description: 'Payment for INV-001' },
  { id: '2', type: 'expense', amount: 250, category: 'Software', vendor: 'Adobe', date: '2023-10-20', description: 'Creative Cloud Subscription' },
  { id: '3', type: 'expense', amount: 120, category: 'Travel', vendor: 'Uber', date: '2023-10-22', description: 'Client Meeting Travel' },
  { id: '4', type: 'income', amount: 500, category: 'Maintenance', vendor: 'Innovate Inc.', date: '2023-11-10', description: 'Payment for INV-004' },
  { id: '5', type: 'expense', amount: 800, category: 'Office Supplies', vendor: 'Staples', date: '2023-11-12', description: 'New office chairs' },
];
