
import type { Client, Invoice, Quotation, Proposal, Account, Transaction, AppUser } from './types';
import { subDays, addDays } from 'date-fns';

const now = new Date();

export const users: AppUser[] = [
    {
        uid: 'dev-user-1',
        email: 'user@example.com',
        tenantId: 'tenant-1',
        role: 'admin',
    }
]

export let clients: Client[] = [
  {
    id: '1',
    tenantId: 'tenant-1',
    name: 'Innovate Inc.',
    contactPerson: 'John Doe',
    email: 'john.doe@innovate.com',
    phone: '123-456-7890',
    address: '123 Tech Park, Silicon Valley, CA',
    website: 'https://innovate.com',
    status: 'won',
    source: 'Referral',
    tags: ['enterprise', 'saas'],
    createdAt: subDays(now, 150).toISOString(),
    updatedAt: subDays(now, 5).toISOString(),
    lastActivity: subDays(now, 5).toISOString(),
    totalRevenue: 75000,
  },
  {
    id: '2',
    tenantId: 'tenant-1',
    name: 'Synergy Corp',
    contactPerson: 'Jane Smith',
    email: 'jane.smith@synergy.com',
    phone: '987-654-3210',
    address: '456 Business Blvd, New York, NY',
    status: 'proposal',
    source: 'Website',
    createdAt: subDays(now, 90).toISOString(),
    updatedAt: subDays(now, 20).toISOString(),
    lastActivity: subDays(now, 20).toISOString(),
    totalRevenue: 25000,
  },
  {
    id: '3',
    tenantId: 'tenant-1',
    name: 'Quantum Solutions',
    contactPerson: 'Peter Jones',
    email: 'peter.jones@quantum.com',
    phone: '555-123-4567',
    status: 'lead',
    source: 'Cold Call',
    createdAt: subDays(now, 10).toISOString(),
    updatedAt: subDays(now, 10).toISOString(),
    lastActivity: subDays(now, 10).toISOString(),
    totalRevenue: 0,
  },
];

export let invoices: Invoice[] = [
  {
    id: 'inv-001',
    tenantId: 'tenant-1',
    invoiceNumber: 'INV-001',
    clientId: '1',
    client: {
        id: '1',
        name: 'Innovate Inc.',
        email: 'john.doe@innovate.com',
        address: '123 Tech Park, Silicon Valley, CA'
    },
    items: [
      { description: 'Q3 Consulting Services', quantity: 1, unitPrice: 50000 },
      { description: 'Cloud Infrastructure Setup', quantity: 1, unitPrice: 25000 },
    ],
    totalAmount: 75000,
    status: 'paid',
    issueDate: subDays(now, 45).toISOString(),
    dueDate: subDays(now, 15).toISOString(),
    currency: 'USD',
  },
  {
    id: 'inv-002',
    tenantId: 'tenant-1',
    invoiceNumber: 'INV-002',
    clientId: '2',
    client: {
        id: '2',
        name: 'Synergy Corp',
        email: 'jane.smith@synergy.com',
        address: '456 Business Blvd, New York, NY'
    },
    items: [{ description: 'Initial Project Retainer', quantity: 1, unitPrice: 25000 }],
    totalAmount: 25000,
    status: 'sent',
    issueDate: subDays(now, 20).toISOString(),
    dueDate: addDays(now, 10).toISOString(),
    currency: 'USD',
  },
];

export let quotations: Quotation[] = [
    {
        id: 'quo-001',
        tenantId: 'tenant-1',
        quotationNumber: 'QUO-2024-001',
        clientId: '3',
        client: {
            id: '3',
            name: 'Quantum Solutions',
            email: 'peter.jones@quantum.com',
        },
        items: [
            { description: 'Discovery Workshop', quantity: 1, unitPrice: 5000 },
            { description: 'Phase 1 Development', quantity: 1, unitPrice: 45000 },
        ],
        totalAmount: 50000,
        status: 'sent',
        issueDate: subDays(now, 10).toISOString(),
        dueDate: addDays(now, 20).toISOString(),
        currency: 'USD',
    }
];

export let proposals: Proposal[] = [];

export let accounts: Account[] = [
    { id: 'acc_cash', tenantId: 'tenant-1', name: 'Cash', type: 'asset', subtype: 'Cash', balance: 50000, currency: 'USD', createdAt: new Date().toISOString() },
    { id: 'acc_ar', tenantId: 'tenant-1', name: 'Accounts Receivable', type: 'asset', subtype: 'AR', balance: 25000, currency: 'USD', createdAt: new Date().toISOString() },
    { id: 'acc_income', tenantId: 'tenant-1', name: 'Sales', type: 'income', subtype: 'Sales', balance: 75000, currency: 'USD', createdAt: new Date().toISOString() },
    { id: 'acc_expense_software', tenantId: 'tenant-1', name: 'Software', type: 'expense', subtype: 'Software', balance: 5000, currency: 'USD', createdAt: new Date().toISOString() },
];

export let transactions: Transaction[] = [
    { 
        id: 'txn_1', 
        tenantId: 'tenant-1', 
        date: subDays(now, 15).toISOString(), 
        amount: 75000, 
        description: 'Payment for INV-001', 
        accountId: 'acc_income', 
        paymentAccountId: 'acc_cash', 
        referenceId: 'inv-001' 
    },
    { 
        id: 'txn_2', 
        tenantId: 'tenant-1', 
        date: subDays(now, 5).toISOString(), 
        amount: 500, 
        description: 'Figma Subscription', 
        accountId: 'acc_expense_software',
        paymentAccountId: 'acc_cash', 
    }
];
