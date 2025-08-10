
import type { Client, Invoice, Quotation, Proposal, Account, AppUser, JournalEntry, CatalogItem, Role } from './types';
import { subDays, addDays } from 'date-fns';

const now = new Date();

export let roles: Role[] = [
    {
        id: 'role-admin',
        tenantId: 'tenant-1',
        name: 'Admin',
        description: 'Full access to all modules and settings.',
        permissions: { 
            dashboard: ['admin'],
            clients: ['admin'],
            'sales.invoices': ['admin'],
            'sales.quotations': ['admin'],
            'sales.proposals': ['admin'],
            'accounting.overview': ['admin'],
            'accounting.journal': ['admin'],
            'accounting.bills': ['admin'],
            reports: ['admin'],
            ai: ['admin'],
        },
        isSystemRole: true,
    },
    {
        id: 'role-finance',
        tenantId: 'tenant-1',
        name: 'Finance',
        description: 'Can manage financial records but not settings.',
        permissions: {},
        isSystemRole: false,
    },
     {
        id: 'role-sales',
        tenantId: 'tenant-1',
        name: 'Sales',
        description: 'Can manage sales documents and clients.',
        permissions: {},
        isSystemRole: false,
    }
];

export let users: AppUser[] = [
    {
        uid: 'dev-user-1',
        name: 'Dev User',
        email: 'user@example.com',
        displayName: 'Dev User',
        status: 'active',
        roleId: 'role-admin',
        tenantId: 'tenant-1',
        memberships: {
            'tenant-1': { roleId: 'role-admin', status: 'active' }
        }
    }
];

export let clients: Client[] = [
  {
    id: '1',
    tenantId: 'tenant-1',
    companyName: 'Innovate Inc.',
    contacts: [{ name: 'John Doe', email: 'john.doe@innovate.com', phone: '123-456-7890', role: 'Primary' }],
    address: '123 Tech Park, Silicon Valley, CA',
    website: 'https://innovate.com',
    status: 'won',
    source: 'Referral',
    tags: ['enterprise', 'saas'],
    createdAt: subDays(now, 150).toISOString(),
    updatedAt: subDays(now, 5).toISOString(),
    lastActivity: subDays(now, 5).toISOString(),
    totalRevenue: 75000,
    balance: 0,
  },
  {
    id: '2',
    tenantId: 'tenant-1',
    companyName: 'Synergy Corp',
    contacts: [{ name: 'Jane Smith', email: 'jane.smith@synergy.com', phone: '987-654-3210', role: 'CEO' }],
    address: '456 Business Blvd, New York, NY',
    status: 'proposal',
    source: 'Website',
    createdAt: subDays(now, 90).toISOString(),
    updatedAt: subDays(now, 20).toISOString(),
    lastActivity: subDays(now, 20).toISOString(),
    totalRevenue: 25000,
    balance: 25000,
  },
  {
    id: '3',
    tenantId: 'tenant-1',
    companyName: 'Quantum Solutions',
    contacts: [{ name: 'Peter Jones', email: 'peter.jones@quantum.com', phone: '555-123-4567', role: 'CTO' }],
    status: 'lead',
    source: 'Cold Call',
    createdAt: subDays(now, 10).toISOString(),
    updatedAt: subDays(now, 10).toISOString(),
    lastActivity: subDays(now, 10).toISOString(),
    totalRevenue: 0,
    balance: 0,
  },
];

export let accounts: Account[] = [
    // Assets (1000-1999)
    { id: 'acc_cash', tenantId: 'tenant-1', name: 'Cash', accountNumber: '1010', type: 'asset', subtype: 'Cash', balance: 50000, currency: 'USD', inactive: false, createdAt: new Date().toISOString() },
    { id: 'acc_ar', tenantId: 'tenant-1', name: 'Accounts Receivable', accountNumber: '1200', type: 'asset', subtype: 'Accounts Receivable', balance: 25000, currency: 'USD', inactive: false, createdAt: new Date().toISOString() },
    
    // Liabilities (2000-2999)
    { id: 'acc_ap', tenantId: 'tenant-1', name: 'Accounts Payable', accountNumber: '2010', type: 'liability', subtype: 'Accounts Payable', balance: 2000, currency: 'USD', inactive: false, createdAt: new Date().toISOString() },
    
    // Equity (3000-3999)
    { id: 'acc_equity', tenantId: 'tenant-1', name: 'Owner\'s Equity', accountNumber: '3000', type: 'equity', subtype: 'Retained Earnings', balance: 73000, currency: 'USD', inactive: false, createdAt: new Date().toISOString() },
    
    // Income (4000-4999)
    { id: 'acc_income_consulting', tenantId: 'tenant-1', name: 'Consulting Income', accountNumber: '4000', type: 'income', subtype: 'Consulting', balance: 0, currency: 'USD', inactive: false, createdAt: new Date().toISOString() },
    
    // Expenses (5000-5999)
    { id: 'acc_expense_software', tenantId: 'tenant-1', name: 'Software', accountNumber: '5010', type: 'expense', subtype: 'Software', balance: 0, currency: 'USD', inactive: false, createdAt: new Date().toISOString() },
];

export let invoices: Invoice[] = [
  {
    id: 'inv-001',
    tenantId: 'tenant-1',
    invoiceNumber: 'INV-001',
    clientId: '1',
    client: { id: '1', companyName: 'Innovate Inc.', email: 'john.doe@innovate.com', address: '123 Tech Park, Silicon Valley, CA' },
    items: [{ description: 'Q3 Consulting Services', quantity: 1, unitPrice: 75000 }],
    totalAmount: 75000,
    paidAmount: 75000,
    balance: 0,
    status: 'paid',
    issueDate: subDays(now, 45).toISOString(),
    dueDate: subDays(now, 15).toISOString(),
    currency: 'USD',
    journalEntryId: 'je-001',
  },
  {
    id: 'inv-002',
    tenantId: 'tenant-1',
    invoiceNumber: 'INV-002',
    clientId: '2',
    client: { id: '2', companyName: 'Synergy Corp', email: 'jane.smith@synergy.com', address: '456 Business Blvd, New York, NY' },
    items: [{ description: 'Initial Project Retainer', quantity: 1, unitPrice: 25000 }],
    totalAmount: 25000,
    paidAmount: 0,
    balance: 25000,
    status: 'sent',
    issueDate: subDays(now, 20).toISOString(),
    dueDate: addDays(now, 10).toISOString(),
    currency: 'USD',
    journalEntryId: 'je-002',
  },
];

export let journalEntries: JournalEntry[] = [
    {
        id: 'je-001',
        tenantId: 'tenant-1',
        date: subDays(now, 45).toISOString(),
        description: 'Invoice INV-001 for Innovate Inc.',
        referenceType: 'invoice',
        referenceId: 'inv-001',
        lines: [
            { accountId: 'acc_ar', debit: 75000, credit: 0, memo: 'A/R for INV-001' },
            { accountId: 'acc_income_consulting', debit: 0, credit: 75000, memo: 'Income for INV-001' }
        ]
    },
    {
        id: 'je-001-payment',
        tenantId: 'tenant-1',
        date: subDays(now, 15).toISOString(),
        description: 'Payment for Invoice INV-001',
        referenceType: 'payment',
        referenceId: 'inv-001',
        lines: [
            { accountId: 'acc_cash', debit: 75000, credit: 0 },
            { accountId: 'acc_ar', debit: 0, credit: 75000 }
        ]
    },
    {
        id: 'je-002',
        tenantId: 'tenant-1',
        date: subDays(now, 20).toISOString(),
        description: 'Invoice INV-002 for Synergy Corp',
        referenceType: 'invoice',
        referenceId: 'inv-002',
        lines: [
            { accountId: 'acc_ar', debit: 25000, credit: 0, memo: 'A/R for INV-002' },
            { accountId: 'acc_income_consulting', debit: 0, credit: 25000, memo: 'Income for INV-002' }
        ]
    },
    { 
        id: 'je-003',
        tenantId: 'tenant-1', 
        date: subDays(now, 5).toISOString(), 
        description: 'Figma Subscription', 
        referenceType: 'expense',
        lines: [
            { accountId: 'acc_expense_software', debit: 500, credit: 0 },
            { accountId: 'acc_cash', credit: 500, debit: 0 }
        ]
    }
];

export let quotations: Quotation[] = [
    {
        id: 'quo-001',
        tenantId: 'tenant-1',
        quotationNumber: 'QUO-2024-001',
        clientId: '3',
        client: { id: '3', companyName: 'Quantum Solutions', email: 'peter.jones@quantum.com' },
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

export let proposals: Proposal[] = [
    {
        id: 'prop-001',
        tenantId: 'tenant-1',
        proposalNumber: 'PROP-2024-001',
        clientId: '2',
        client: { id: '2', companyName: 'Synergy Corp', email: 'jane.smith@synergy.com' },
        title: 'Q3 Marketing Campaign Strategy',
        summary: 'A comprehensive strategy document outlining the plan for the upcoming quarter.',
        items: [{ description: 'Strategy & Planning', quantity: 1, unitPrice: 15000 }],
        totalAmount: 15000,
        status: 'accepted',
        issueDate: subDays(now, 45).toISOString(),
        validUntilDate: subDays(now, 15).toISOString(),
        currency: 'USD',
    }
];

export let catalogItems: CatalogItem[] = [
    { id: 'cat-1', tenantId: 'tenant-1', name: 'Standard Website Package', description: '5-page responsive website design and development.', unitPrice: 5000 },
    { id: 'cat-2', tenantId: 'tenant-1', name: 'E-commerce Store Package', description: 'Full e-commerce setup with up to 50 products.', unitPrice: 12000 },
    { id: 'cat-3', tenantId: 'tenant-1', name: 'Monthly SEO Service', description: 'Ongoing SEO optimization and reporting.', unitPrice: 1500 },
    { id: 'cat-4', tenantId: 'tenant-1', name: 'Consulting Hour', description: 'One hour of strategic consulting.', unitPrice: 250 },
    { id: 'cat-5', tenantId: 'tenant-1', name: 'Logo Design', description: 'Includes 3 concepts and final vector files.', unitPrice: 1200 },
];
