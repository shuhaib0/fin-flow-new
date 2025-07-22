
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

export type AccountType = 'asset' | 'liability' | 'equity' | 'income' | 'expense';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  subtype: string;
  balance: number;
  currency: string;
  createdAt: string;
};

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  description: string;
  // For single-entry, we just need one account.
  // For income, this is the income account. For expenses, the expense account.
  accountId: string; 
  // We can track the other side for context, e.g., which bank account was used.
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
