
'use client';

// MOCK SERVICE
import { transactions as mockTransactions, accounts as mockAccounts } from '@/lib/data';
import type { Transaction } from '@/lib/types';

let transactions = [...mockTransactions];
let accounts = [...mockAccounts];

export async function getAllTransactions(tenantId: string): Promise<Transaction[]> {
  return Promise.resolve(transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
}

export async function addTransaction(transactionData: Omit<Transaction, 'id' | 'date' | 'tenantId'>, tenantId: string): Promise<Transaction> {
  const newTransaction: Transaction = {
    ...transactionData,
    id: `txn_${transactions.length + 1}`,
    tenantId,
    date: new Date().toISOString(),
  };

  transactions.push(newTransaction);
  
  // Mock balance update
  const categoryAccount = accounts.find(a => a.id === newTransaction.accountId);
  const paymentAccount = accounts.find(a => a.id === newTransaction.paymentAccountId);

  if (categoryAccount && paymentAccount) {
    if (categoryAccount.type === 'expense') {
        categoryAccount.balance += newTransaction.amount;
        paymentAccount.balance -= newTransaction.amount;
    } else if (categoryAccount.type === 'income') {
        categoryAccount.balance += newTransaction.amount;
        paymentAccount.balance += newTransaction.amount;
    }
  }

  return Promise.resolve(newTransaction);
}
