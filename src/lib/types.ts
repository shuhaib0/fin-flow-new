
import type { Timestamp } from 'firebase/firestore';

export type ClientStatus =
  | 'lead'
  | 'contacted'
  | 'qualified'
  | 'proposal'
  | 'negotiation'
  | 'won'
  | 'lost';

export interface Client {
  id: string; // Firestore document ID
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
  createdAt: Timestamp;
  updatedAt: Timestamp;
  lastActivity?: Timestamp;
  totalRevenue?: number;
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue';

export interface Invoice {
  id: string; // Firestore document ID
  tenantId: string;
  invoiceNumber: string;
  client: { id: string; name: string; email: string; address?: string; }; // Embedded client info
  clientId: string; // Reference to client document
  items: InvoiceItem[];
  totalAmount: number;
  status: InvoiceStatus;
  issueDate: Timestamp;
  dueDate: Timestamp;
  currency: 'USD' | 'EUR' | 'GBP' | 'INR';
  notes?: string;
  quotationRef?: string;
}

export type QuotationStatus = 'draft' | 'sent' | 'accepted' | 'rejected';

export interface Quotation {
  id: string; // Firestore document ID
  tenantId: string;
  quotationNumber: string;
  clientId: string;
  client: { id: string; name: string; email: string; address?: string; };
  items: InvoiceItem[];
  totalAmount: number;
  status: QuotationStatus;
  issueDate: Timestamp;
  dueDate: Timestamp;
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
  issueDate: Timestamp;
  validUntilDate: Timestamp;
  currency: 'USD' | 'EUR' | 'GBP' | 'INR';
}

export type AccountType = 'asset' | 'liability' | 'equity' | 'income' | 'expense';

export interface Account {
  id: string;
  tenantId: string;
  name: string;
  type: AccountType;
  subtype: string;
  balance: number;
  currency: string;
  createdAt: Timestamp;
};

export interface Transaction {
  id: string;
  tenantId: string;
  date: Timestamp;
  amount: number;
  description: string;
  accountId: string; 
  paymentAccountId: string; 
  linkedClientId?: string;
  referenceType?: 'invoice' | 'expense' | 'payroll';
  referenceId?: string;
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
    createdAt: Timestamp;
}

export interface AppUser {
    uid: string; // Matches Auth UID
    email: string;
    tenantId: string;
    role: 'admin' | 'member';
}
