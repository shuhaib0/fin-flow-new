export interface Client {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  status: 'active' | 'inactive';
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  client: Pick<Client, 'id' | 'name'>;
  items: InvoiceItem[];
  totalAmount: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  issueDate: string;
  dueDate: string;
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
