
import type { Client, Invoice, Transaction, Quotation, Proposal, Account } from './types';

export const clients: Client[] = [
  { id: '1', name: 'Innovate Inc.', contactPerson: 'John Doe', email: 'john.doe@innovate.com', phone: '123-456-7890', address: '123 Innovation Drive, Techville, USA', status: 'won', totalRevenue: 18000, createdAt: '2023-01-15', updatedAt: '2023-10-25', lastActivity: '2023-10-25' },
  { id: '2', name: 'Solutions Co.', contactPerson: 'Jane Smith', email: 'jane.smith@solutions.com', phone: '234-567-8901', address: '456 Solution Ave, Business City, USA', status: 'won', totalRevenue: 12300.50, createdAt: '2023-02-20', updatedAt: '2023-11-01', lastActivity: '2023-11-01' },
  { id: '3', name: 'Synergy Corp.', contactPerson: 'Peter Jones', email: 'peter.jones@synergy.com', phone: '345-678-9012', address: '789 Synergy Blvd, Corporate Town, USA', status: 'lost', totalRevenue: 0, createdAt: '2023-03-10', updatedAt: '2023-09-15', lastActivity: '2023-09-15' },
  { id: '4', name: 'Quantum Leap', contactPerson: 'Mary Johnson', email: 'mary.j@quantum.com', phone: '456-789-0123', address: '101 Quantum Rd, Futureville, USA', status: 'proposal', totalRevenue: 9800, createdAt: '2023-04-05', updatedAt: '2023-11-05', lastActivity: '2023-11-05' },
  { id: '5', name: 'Apex Solutions', contactPerson: 'David Williams', email: 'david.w@apex.com', phone: '567-890-1234', address: '210 Apex Peak, Summit City, USA', status: 'negotiation', totalRevenue: 5400.75, createdAt: '2023-05-12', updatedAt: '2023-11-10', lastActivity: '2023-11-10' },
  { id: '6', name: 'New Horizons', contactPerson: 'Sarah Brown', email: 'sarah.b@newhorizons.com', phone: '678-901-2345', address: '321 Horizon Ct, Discovery Plains, USA', status: 'qualified', createdAt: '2023-06-22', updatedAt: '2023-11-12', lastActivity: '2023-11-12' },
  { id: '7', name: 'Lead Gen Example', contactPerson: 'Tom Wilson', email: 'tom.w@leadgen.com', phone: '789-012-3456', address: '432 Lead St, Prospect Valley, USA', status: 'lead', createdAt: '2023-07-01', updatedAt: '2023-10-30', lastActivity: '2023-10-30' },
];

export const invoices: Invoice[] = [
  {
    id: 'INV-001',
    invoiceNumber: 'INV-001',
    client: { id: '1', name: 'Innovate Inc.', email: 'john.doe@innovate.com', address: '123 Innovation Drive, Techville, USA' },
    items: [{ description: 'Consulting Services', quantity: 1, unitPrice: 1500 }],
    totalAmount: 1500,
    status: 'paid',
    issueDate: '2023-10-01',
    dueDate: '2023-10-31',
    currency: 'USD',
  },
  {
    id: 'INV-002',
    invoiceNumber: 'INV-002',
    client: { id: '2', name: 'Solutions Co.', email: 'jane.smith@solutions.com', address: '456 Solution Ave, Business City, USA' },
    items: [
      { description: 'Software Development', quantity: 20, unitPrice: 120 },
      { description: 'Cloud Hosting', quantity: 1, unitPrice: 50 },
    ],
    totalAmount: 2450,
    status: 'sent',
    issueDate: '2023-10-15',
    dueDate: '2023-11-15',
    currency: 'USD',
  },
  {
    id: 'INV-003',
    invoiceNumber: 'INV-003',
    client: { id: '4', name: 'Quantum Leap', email: 'mary.j@quantum.com', address: '101 Quantum Rd, Futureville, USA' },
    items: [{ description: 'Marketing Campaign', quantity: 1, unitPrice: 3000 }],
    totalAmount: 3000,
    status: 'draft',
    issueDate: '2023-11-01',
    dueDate: '2023-12-01',
    currency: 'USD',
  },
    {
    id: 'INV-004',
    invoiceNumber: 'INV-004',
    client: { id: '1', name: 'Innovate Inc.', email: 'john.doe@innovate.com', address: '123 Innovation Drive, Techville, USA' },
    items: [{ description: 'Website Maintenance', quantity: 1, unitPrice: 500 }],
    totalAmount: 500,
    status: 'paid',
    issueDate: '2023-11-05',
    dueDate: '2023-11-20',
    currency: 'USD',
  },
  {
    id: 'INV-005',
    invoiceNumber: 'INV-005',
    client: { id: '5', name: 'Apex Solutions', email: 'david.w@apex.com', address: '210 Apex Peak, Summit City, USA' },
    items: [{ description: 'UI/UX Design', quantity: 10, unitPrice: 100 }],
    totalAmount: 1000,
    status: 'overdue',
    issueDate: '2023-09-01',
    dueDate: '2023-10-01',
    currency: 'USD',
  },
];

export const quotations: Quotation[] = [
    {
        id: 'QUO-001',
        quotationNumber: 'QUO-001',
        client: { id: '6', name: 'New Horizons', email: 'sarah.b@newhorizons.com', address: '321 Horizon Ct, Discovery Plains, USA' },
        items: [{ description: 'Initial Design Mockups', quantity: 1, unitPrice: 1200 }],
        totalAmount: 1200,
        status: 'sent',
        issueDate: '2023-11-12',
        dueDate: '2023-11-20',
        currency: 'USD',
    },
    {
        id: 'QUO-002',
        quotationNumber: 'QUO-002',
        client: { id: '7', name: 'Lead Gen Example', email: 'tom.w@leadgen.com', address: '432 Lead St, Prospect Valley, USA' },
        items: [{ description: 'SEO Audit', quantity: 1, unitPrice: 800 }],
        totalAmount: 800,
        status: 'draft',
        issueDate: '2023-11-15',
        dueDate: '2023-11-25',
        currency: 'USD',
    }
];

export const proposals: Proposal[] = [
    {
        id: 'PROP-001',
        proposalNumber: 'PROP-001',
        client: { id: '4', name: 'Quantum Leap', email: 'mary.j@quantum.com', address: '101 Quantum Rd, Futureville, USA' },
        title: 'Q4 Digital Marketing Strategy',
        summary: 'A comprehensive digital marketing strategy to boost online presence and lead generation for Q4.',
        items: [
            { description: 'Social Media Campaign Management', quantity: 3, unitPrice: 1500 },
            { description: 'Content Creation (10 articles)', quantity: 1, unitPrice: 2000 },
            { description: 'PPC Campaign Setup & Management', quantity: 1, unitPrice: 1000 },
        ],
        totalAmount: 7500,
        status: 'sent',
        issueDate: '2023-11-05',
        validUntilDate: '2023-11-20',
        currency: 'USD',
    },
    {
        id: 'PROP-002',
        proposalNumber: 'PROP-002',
        client: { id: '5', name: 'Apex Solutions', email: 'david.w@apex.com', address: '210 Apex Peak, Summit City, USA' },
        title: 'CRM Integration Project',
        summary: 'Proposal to integrate a new CRM system into existing sales and support workflows.',
        items: [
            { description: 'System Analysis & Scoping', quantity: 40, unitPrice: 100 },
            { description: 'CRM Software Licensing', quantity: 1, unitPrice: 2500 },
            { description: 'Implementation & Data Migration', quantity: 80, unitPrice: 120 },
        ],
        totalAmount: 16100,
        status: 'accepted',
        issueDate: '2023-11-10',
        validUntilDate: '2023-11-25',
        currency: 'USD',
    }
];

// Chart of Accounts
export const accounts: Account[] = [
  // Assets
  { id: 'asset-cash-bank', name: 'Main Bank Account', type: 'asset', subtype: 'Cash', balance: 50000, currency: 'USD', createdAt: '2023-01-01' },
  { id: 'asset-cash-upi', name: 'UPI Wallet', type: 'asset', subtype: 'Cash', balance: 5000, currency: 'USD', createdAt: '2023-01-01' },
  { id: 'asset-ar', name: 'Accounts Receivable', type: 'asset', subtype: 'Accounts Receivable', balance: 2450, currency: 'USD', createdAt: '2023-01-01' },
  // Liabilities
  { id: 'liability-ap', name: 'Accounts Payable', type: 'liability', subtype: 'Accounts Payable', balance: 1050, currency: 'USD', createdAt: '2023-01-01' },
  { id: 'liability-cc', name: 'Business Credit Card', type: 'liability', subtype: 'Credit Card', balance: 2500, currency: 'USD', createdAt: '2023-01-01' },
  // Equity
  { id: 'equity-capital', name: "Founder's Capital", type: 'equity', subtype: 'Founder Capital', balance: 40000, currency: 'USD', createdAt: '2023-01-01' },
  { id: 'equity-retained', name: 'Retained Earnings', type: 'equity', subtype: 'Retained Earnings', balance: 13850, currency: 'USD', createdAt: '2023-01-01' },
  // Income
  { id: 'income-services', name: 'Service Revenue', type: 'income', subtype: 'Service Revenue', balance: 2000, currency: 'USD', createdAt: '2023-01-01' },
  { id: 'income-other', name: 'Other Income', type: 'income', subtype: 'Other Income', balance: 0, currency: 'USD', createdAt: '2023-01-01' },
  // Expenses
  { id: 'expense-software', name: 'Software & Subscriptions', type: 'expense', subtype: 'Software', balance: 250, currency: 'USD', createdAt: '2023-01-01' },
  { id: 'expense-travel', name: 'Travel', type: 'expense', subtype: 'Travel', balance: 120, currency: 'USD', createdAt: '2023-01-01' },
  { id: 'expense-office', name: 'Office Supplies', type: 'expense', subtype: 'Office/Admin', balance: 800, currency: 'USD', createdAt: '2023-01-01' },
  { id: 'expense-marketing', name: 'Marketing', type: 'expense', subtype: 'Marketing', balance: 0, currency: 'USD', createdAt: '2023-01-01' },
];


export const transactions: Transaction[] = [
  { id: '1', date: '2023-10-15', amount: 1500, description: 'Payment for INV-001', accountId: 'income-services', paymentAccountId: 'asset-cash-bank', linkedClientId: '1', referenceType: 'invoice', referenceId: 'INV-001' },
  { id: '2', date: '2023-10-20', amount: 250, description: 'Creative Cloud Subscription', accountId: 'expense-software', paymentAccountId: 'liability-cc' },
  { id: '3', date: '2023-10-22', amount: 120, description: 'Client Meeting Travel', accountId: 'expense-travel', paymentAccountId: 'asset-cash-upi' },
  { id: '4', date: '2023-11-10', amount: 500, description: 'Payment for INV-004', accountId: 'income-services', paymentAccountId: 'asset-cash-bank', linkedClientId: '1', referenceType: 'invoice', referenceId: 'INV-004' },
  { id: '5', date: '2023-11-12', amount: 800, description: 'New office chairs', accountId: 'expense-office', paymentAccountId: 'asset-cash-bank' },
];
