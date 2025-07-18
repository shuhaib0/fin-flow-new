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
  createdAt: string;
  updatedAt: string;
  lastActivity?: string;
  totalRevenue?: number;
  invoiceCount?: number;
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  client: Pick<Client, 'id' | 'name' | 'email' | 'address'>;
  items: InvoiceItem[];
  totalAmount: number;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  currency: 'USD' | 'EUR' | 'GBP' | 'INR';
  notes?: string;
  quotationRef?: string;
}

export type QuotationStatus = 'draft' | 'sent' | 'accepted' | 'rejected';

export interface Quotation {
  id: string;
  quotationNumber: string;
  client: Pick<Client, 'id' | 'name' | 'email' | 'address'>;
  items: InvoiceItem[];
  totalAmount: number;
  status: QuotationStatus;
  issueDate: string;
  dueDate: string;
  currency: 'USD' | 'EUR' | 'GBP' | 'INR';
  notes?: string;
}

export type ProposalStatus = 'draft' | 'sent' | 'accepted' | 'rejected';

export interface Proposal {
  id: string;
  proposalNumber: string;
  client: Pick<Client, 'id' | 'name' | 'email' | 'address'>;
  title: string;
  summary: string;
  items: InvoiceItem[];
  totalAmount: number;
  status: ProposalStatus;
  issueDate: string;
  validUntilDate: string;
  currency: 'USD' | 'EUR' | 'GBP' | 'INR';
}

export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  vendor: string;
  date: string;
  description: string;
}
