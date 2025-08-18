

export type ClientStatus =
  | 'lead'
  | 'contacted'
  | 'qualified'
  | 'proposal'
  | 'negotiation'
  | 'won'
  | 'lost';
  
export interface ClientContact {
    name: string;
    email: string;
    phone: string;
    role?: string;
}

// Corresponds to 'customers'
export interface Client {
  id: string;
  tenantId: string;
  companyName: string;
  contacts: ClientContact[];
  address?: string;
  website?: string;
  taxId?: string;
  status: ClientStatus;
  source?: string;
  tags?: string[];
  notes?: string;
  createdAt: string; // ISO String
  updatedAt: string; // ISO String
  lastActivity: string; // ISO String
  totalRevenue?: number;
  balance?: number; // For AR tracking
}

export interface Vendor {
  id: string;
  tenantId: string;
  name: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  taxId?: string;
  createdAt: string; // ISO String
  updatedAt: string; // ISO String
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'partial' | 'overdue' | 'void';

export interface DunningEvent {
    id: string;
    date: string; // ISO string
    status: 'sent' | 'failed' | 'skipped';
    stage: 'before_due' | 'on_due' | 'after_due_7' | 'after_due_14' | 'after_due_30';
    details?: string;
}

export interface Recurrence {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  endDate?: string; // ISO string
  nextInvoiceDate: string; // ISO string
}

export interface Invoice {
  id:string;
  tenantId: string;
  invoiceNumber: string;
  clientId: string;
  client: { id: string; companyName: string; email: string; address?: string };
  items: InvoiceItem[];
  totalAmount: number;
  paidAmount: number;
  balance: number;
  status: InvoiceStatus;
  issueDate: string; // ISO String
  dueDate: string; // ISO String
  currency: string; // e.g., 'USD'
  notes?: string;
  taxId?: string; // Kept for backwards compatibility if needed
  taxRate?: number;
  journalEntryId?: string;
  payments?: InvoicePayment[];
  dunningHistory?: DunningEvent[];
  recurrence?: Recurrence;
}

export interface InvoicePayment {
    id: string;
    invoiceId: string;
    tenantId: string;
    date: string; // ISO String
    amount: number;
    paymentMethod: string;
    journalEntryId?: string;
}

export interface BillItem {
  description: string;
  quantity: number;
  unitPrice: number;
  taxId?: string;
}

export type BillStatus = 'draft' | 'submitted' | 'approved' | 'paid' | 'partial' | 'void';

export interface Bill {
  id: string;
  tenantId: string;
  vendorId: string;
  billNumber?: string; // Vendor's invoice number
  items: BillItem[];
  totalAmount: number;
  paidAmount: number;
  balance: number;
  status: BillStatus;
  issueDate: string; // ISO String
  dueDate: string; // ISO String
  currency: string;
  notes?: string;
  journalEntryId?: string;
}

export interface BillPayment {
    id: string;
    billId: string;
    tenantId: string;
    date: string; // ISO String
    amount: number;
    paymentMethod?: string;
    journalEntryId: string;
}

export type QuotationStatus = 'draft' | 'sent' | 'viewed' | 'accepted' | 'declined' | 'expired';

export interface Quotation {
  id: string;
  tenantId: string;
  quotationNumber: string;
  clientId: string;
  client: { id: string; companyName: string; email: string; address?: string; }; // Denormalized for convenience
  items: InvoiceItem[];
  totalAmount: number;
  status: QuotationStatus;
  issueDate: string; // ISO String
  dueDate: string; // ISO String
  currency: string;
  notes?: string;
}

export type ProposalStatus = 'draft' | 'sent' | 'viewed' | 'accepted' | 'rejected';

export interface Proposal {
  id: string;
  tenantId: string;
  proposalNumber: string;
  clientId: string;
  client: { id: string; companyName: string; email: string; address?: string; }; // Denormalized
  title: string;
  summary: string;
  items: InvoiceItem[];
  totalAmount: number;
  status: ProposalStatus;
  issueDate: string; // ISO String
  validUntilDate: string; // ISO String
  currency: string;
  terms?: string;
  notes?: string;
}


export type AccountType = 'asset' | 'liability' | 'equity' | 'income' | 'expense';

export interface Account {
  id: string;
  tenantId: string;
  name: string;
  accountNumber: string;
  type: AccountType;
  subtype: string; // More specific user-defined category
  balance: number;
  inactive: boolean;
  currency: string;
  createdAt: string; // ISO String
}

export interface JournalLine {
    accountId: string;
    debit: number;
    credit: number;
    memo?: string;
}

export interface JournalEntry {
  id: string;
  tenantId: string;
  date: string; // ISO String
  description: string;
  lines: JournalLine[];
  referenceType?: 'invoice' | 'bill' | 'payment' | 'expense' | 'payroll';
  referenceId?: string;
}

export interface TaxRate {
    id: string;
    name: string;
    rate: number;
    isDefault: boolean;
}

export interface CompanyProfile {
  name: string;
  details?: string;
  logo: string | null;
  baseCurrency: 'USD' | 'EUR' | 'GBP';
  taxRates: TaxRate[];
}

export type ModuleScope =
  | 'dashboard'
  | 'clients'
  | 'sales.invoices'
  | 'sales.quotations'
  | 'sales.proposals'
  | 'accounting.overview'
  | 'accounting.journal'
  | 'accounting.bills'
  | 'reports'
  | 'ai';

export type Action = 'read' | 'create' | 'update' | 'delete' | 'admin';

export type PermissionSet = {
  [K in ModuleScope]?: Action[];
};

export interface Role {
    id: string;
    tenantId: string;
    name: string;
    description?: string;
    permissions: PermissionSet;
    isSystemRole: boolean;
}

export interface AppUser {
    uid: string; // Matches Auth UID
    name: string;
    email: string;
    displayName: string;
    status: 'active' | 'invited' | 'disabled';
    roleId: string;
    tenantId: string; // The currently active tenant
    memberships: { [tenantId: string]: { roleId: string, status: string } };
}

export interface ClientFormData {
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  address?: string;
  website?: string;
  source?: string;
  tags?: string;
  notes?: string;
  status: ClientStatus;
}

export interface InvoiceFormData {
  clientId: string;
  status: InvoiceStatus;
  issueDate: Date;
  dueDate: Date;
  currency: 'USD' | 'EUR' | 'GBP' | 'INR';
  notes?: string;
  items: InvoiceItem[];
  taxRate?: number;
  isRecurring: boolean;
  recurrenceFrequency?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  recurrenceEndDate?: Date;
}

export interface QuotationFormData {
    clientId: string;
    status: QuotationStatus;
    issueDate: Date;
    dueDate: Date;
    notes?: string;
    items: InvoiceItem[];
}

export interface ProposalFormData {
    clientId: string;
    title: string;
    status: ProposalStatus;
    issueDate: Date;
    validUntilDate: Date;
    summary?: string;
    terms?: string;
    notes?: string;
    items: InvoiceItem[];
}

export interface Transaction {
    id: string;
    tenantId: string;
    description: string;
    amount: number;
    accountId: string;
    paymentAccountId: string;
    date: string; // ISO String
}

export interface CatalogItem {
    id: string;
    tenantId: string;
    name: string;
    sku?: string;
    description: string;
    unitPrice: number;
    taxClass?: string; // e.g., 'standard', 'zero-rated', 'exempt'
}

export interface ProposalReportData {
    totalSent: number;
    totalValueSent: number;
    acceptanceRate: number;
    totalValueWon: number;
    totalValueLost: number;
    pipelineByStatus: { name: string; value: number }[];
}

export interface ClientReportData {
    totalClients: number;
    newClientsLast30Days: number;
    averageRevenuePerClient: number;
    totalOpenBalance: number;
    topClientsByRevenue: Client[];
}
