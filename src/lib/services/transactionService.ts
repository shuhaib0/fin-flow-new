
import { transactions as mockTransactions } from '@/lib/data';
import type { Transaction } from '@/lib/types';

// This is a "in-memory" data store.
// In a real app, this would be replaced with a database connection.
let transactions: Transaction[] = [...mockTransactions];

export function getAllTransactions(): Transaction[] {
  // Return a copy to prevent direct mutation of the in-memory store
  return [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function addTransaction(transactionData: Omit<Transaction, 'id'>): Transaction {
  const newTransaction: Transaction = {
    ...transactionData,
    id: `TXN-${transactions.length + 1}-${Date.now()}`,
  };
  transactions.push(newTransaction);
  
  // In a real app, you'd also update account balances here.
  
  return newTransaction;
}
