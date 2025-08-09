

export type ClientStatus =
  | 'lead'
  | 'contacted'
  | 'qualified'
  | 'proposal'
  | 'negotiation'
  | 'won'
  | 'lost';

// Corresponds to 'customers'
export interface Client {
  id: string;
  tenantId: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address?: string;
  website?: string;
  taxId?: string;
  status: ClientStatus;
  source?: string;
  tags?: string[];
  notes?: string;
  createdAt: string; // ISO String
  updatedAt: string; // ISO String
  lastActivity?: string; // ISO String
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
  taxId?: string; // Link to a tax rate
}

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'partial' | 'overdue' | 'void';

export interface Invoice {
  id: string;
  tenantId: string;
  invoiceNumber: string;
  clientId: string;
  items: InvoiceItem[];
  totalAmount: number;
  paidAmount: number;
  balance: number;
  status: InvoiceStatus;
  issueDate: string; // ISO String
  dueDate: string; // ISO String
  currency: string; // e.g., 'USD'
  notes?: string;
  journalEntryId?: string;
}

export interface InvoicePayment {
    id: string;
    invoiceId: string;
    tenantId: string;
    date: string; // ISO String
    amount: number;
    paymentMethod?: string;
    journalEntryId: string;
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

export type QuotationStatus = 'draft' | 'sent' | 'accepted' | 'rejected';

export interface Quotation {
  id: string;
  tenantId: string;
  quotationNumber: string;
  clientId: string;
  client: { id: string; name: string; email: string; address?: string; }; // Denormalized for convenience
  items: InvoiceItem[];
  totalAmount: number;
  status: QuotationStatus;
  issueDate: string; // ISO String
  dueDate: string; // ISO String
  currency: string;
  notes?: string;
}

export type ProposalStatus = 'draft' | 'sent' | 'accepted' | 'rejected';

export interface Proposal {
  id: string;
  tenantId: string;
  proposalNumber: string;
  clientId: string;
  client: { id: string; name: string; email: string; address?: string; }; // Denormalized
  title: string;
  summary: string;
  items: InvoiceItem[];
  totalAmount: number;
  status: ProposalStatus;
  issueDate: string; // ISO String
  validUntilDate: string; // ISO String
  currency: string;
}


export type AccountType = 'asset' | 'liability' | 'equity' | 'income' | 'expense';

export interface Account {
  id: string;
  tenantId: string;
  name: string;
  accountNumber?: string;
  type: AccountType;
  subtype: string; // More specific user-defined category
  balance: number;
  openingBalance: number;
  active: boolean;
  currency: string;
  createdAt: string; // ISO String
}

export interface JournalLine {
    accountId: string;
    debit: number;
    credit: number;
    memo?: string;
    taxId?: string;
    currency?: string; // For multi-currency entries
    costCenterId?: string;
    projectId?: string;
    clientId?: string;
    vendorId?: string;
}

export interface JournalEntry {
  id: string;
  tenantId: string;
  date: string; // ISO String
  memo: string;
  posted: boolean;
  periodId: string;
  lines: JournalLine[];
  referenceType?: 'invoice' | 'bill' | 'payment' | 'expense' | 'payroll';
  referenceId?: string;
}

export interface TaxRate {
    id: string;
    tenantId: string;
    name: string;
    rate: number; // e.g., 0.20 for 20%
    jurisdiction: string;
    inclusive: boolean;
}

export interface FxRate {
    id: string;
    from: string; // e.g., 'USD'
    to: string; // e.g., 'EUR'
    rate: number;
    date: string; // ISO String
}

export type FiscalPeriodStatus = 'open' | 'closed' | 'locked';

export interface FiscalPeriod {
    id: string;
    tenantId: string;
    year: number;
    period: number; // e.g., 1 for Jan, 12 for Dec
    status: FiscalPeriodStatus;
    startDate: string; // ISO String
    endDate: string; // ISO String
}

export interface Attachment {
    id: string;
    tenantId: string;
    entityId: string; // e.g., journalId, billId
    entityType: 'journal' | 'bill' | 'invoice';
    url: string; // Link to file in cloud storage
    kind: 'receipt' | 'contract' | 'other';
    fileName: string;
    fileType: string;
}

export interface Budget {
    id: string;
    tenantId: string;
    accountId: string;
    periodId: string;
    amount: number;
    costCenterId?: string;
    projectId?: string;
}

export interface CompanyProfile {
  name: string;
  details?: string;
  logo: string | null;
}

export interface Tenant {
    id: string;
    name: string;
    plan: 'free' | 'pro';
    createdAt: string; // ISO String
}

export interface AppUser {
    uid: string; // Matches Auth UID
    email: string;
    tenantId: string;
    role: 'admin' | 'member' | 'accountant' | 'approver' | 'viewer';
}

export interface InvoiceFormData {
  clientId: string;
  status: InvoiceStatus;
  issueDate: Date;
  dueDate: Date;
  currency: string;
  notes?: string;
  items: InvoiceItem[];
}
