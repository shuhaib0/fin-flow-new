
export type ClientStatus =
  | 'lead'
  | 'contacted'
  | 'qualified'
  | 'proposal'
  | 'negotiation'
  | 'won'
  | 'lost';

export interface Client {
  id: string;
  tenantId: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address?: string;
  website?: string;
  status: ClientStatus;
  source?: string;
  tags?: string[];
  notes?: string;
  createdAt: string; // ISO String
  updatedAt: string; // ISO String
  lastActivity?: string; // ISO String
  totalRevenue?: number;
  balance?: number; // New: For AR tracking
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'partial' | 'overdue' | 'void';

export interface Invoice {
  id: string;
  tenantId: string;
  invoiceNumber: string;
  client: { id: string; name: string; email: string; address?: string; };
  clientId: string; 
  items: InvoiceItem[];
  totalAmount: number;
  paidAmount: number; // New: to track payments
  balance: number; // New: totalAmount - paidAmount
  status: InvoiceStatus;
  issueDate: string; // ISO String
  dueDate: string; // ISO String
  currency: 'USD' | 'EUR' | 'GBP' | 'INR';
  notes?: string;
  quotationRef?: string;
  journalEntryId?: string; // New: link to the journal entry
}

export type QuotationStatus = 'draft' | 'sent' | 'accepted' | 'rejected';

export interface Quotation {
  id: string;
  tenantId: string;
  quotationNumber: string;
  clientId: string;
  client: { id: string; name: string; email: string; address?: string; };
  items: InvoiceItem[];
  totalAmount: number;
  status: QuotationStatus;
  issueDate: string; // ISO String
  dueDate: string; // ISO String
  currency: 'USD' | 'EUR' | 'GBP' | 'INR';
  notes?: string;
}

export type ProposalStatus = 'draft' | 'sent' | 'accepted' | 'rejected';

export interface Proposal {
  id: string;
  tenantId: string;
  proposalNumber: string;
  client: { id: string; name: string; email: string; address?: string; };
  clientId: string;
  title: string;
  summary: string;
  items: InvoiceItem[];
  totalAmount: number;
  status: ProposalStatus;
  issueDate: string; // ISO String
  validUntilDate: string; // ISO String
  currency: 'USD' | 'EUR' | 'GBP' | 'INR';
}

export type AccountType = 'asset' | 'liability' | 'equity' | 'income' | 'expense';

export interface Account {
  id: string;
  tenantId: string;
  name: string;
  accountNumber?: string;
  type: AccountType;
  subtype: string;
  balance: number;
  inactive?: boolean;
  currency: string;
  createdAt: string; // ISO String
};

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
  isOpeningBalance?: boolean;
};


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
    role: 'admin' | 'member';
}

export interface InvoiceFormData {
  clientId: string;
  status: InvoiceStatus;
  issueDate: Date;
  dueDate: Date;
  currency: 'USD' | 'EUR' | 'GBP' | 'INR';
  notes?: string;
  items: InvoiceItem[];
}
