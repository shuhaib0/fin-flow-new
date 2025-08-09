
'use client';

import type { JournalEntry } from '@/lib/types';
import { journalEntries as mockJournalEntries, accounts as mockAccounts } from '@/lib/data';

// MOCK SERVICE
let journalEntries = [...mockJournalEntries];
let accounts = [...mockAccounts];

export async function getAllJournalEntries(tenantId: string): Promise<JournalEntry[]> {
  return Promise.resolve(journalEntries);
}

export async function addJournalEntry(entryData: Omit<JournalEntry, 'id' | 'date' | 'tenantId'>, tenantId: string): Promise<JournalEntry> {
  const totalDebits = entryData.lines.reduce((sum, line) => sum + line.debit, 0);
  const totalCredits = entryData.lines.reduce((sum, line) => sum + line.credit, 0);

  if (Math.abs(totalDebits - totalCredits) > 0.001) {
    throw new Error('Transaction does not balance: Debits and Credits must be equal.');
  }
  
  if (entryData.lines.length < 2) {
      throw new Error('A journal entry must have at least two lines.');
  }

  const newEntry: JournalEntry = {
    id: `je-${Date.now()}`,
    ...entryData,
    date: new Date().toISOString(),
    tenantId,
  };
  
  // Update account balances
  for (const line of entryData.lines) {
      const account = accounts.find(a => a.id === line.accountId);
      if (account) {
          const debitEffect = (account.type === 'asset' || account.type === 'expense') ? line.debit : -line.debit;
          const creditEffect = (account.type === 'asset' || account.type === 'expense') ? -line.credit : line.credit;
          account.balance += debitEffect + creditEffect;
      }
  }

  journalEntries.push(newEntry);
  return Promise.resolve(newEntry);
}
