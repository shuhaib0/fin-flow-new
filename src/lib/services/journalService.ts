
'use client';

import { db } from '@/lib/firebase/config';
import { collection, addDoc, getDocs, query, where, serverTimestamp, writeBatch, Timestamp, doc, getDoc, runTransaction } from 'firebase/firestore';
import type { JournalEntry, Account } from '@/lib/types';

if (!db) {
  throw new Error("Firebase is not initialized");
}

const journalEntriesCollection = collection(db, 'journal_entries');

export async function getAllJournalEntries(tenantId: string): Promise<JournalEntry[]> {
  const q = query(journalEntriesCollection, where('tenantId', '==', tenantId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
          id: doc.id,
          ...data,
          date: (data.date as Timestamp).toDate().toISOString(),
      } as JournalEntry;
  });
}

// The core of the double-entry system.
export async function addJournalEntry(entryData: Omit<JournalEntry, 'id' | 'date' | 'tenantId'>, tenantId: string): Promise<JournalEntry> {
  if (!db) {
      throw new Error("Firebase is not initialized");
  }
  const totalDebits = entryData.lines.reduce((sum, line) => sum + line.debit, 0);
  const totalCredits = entryData.lines.reduce((sum, line) => sum + line.credit, 0);

  // Use a small tolerance for floating point comparisons
  if (Math.abs(totalDebits - totalCredits) > 0.001) {
    throw new Error('Transaction does not balance: Debits and Credits must be equal.');
  }
  
  if (entryData.lines.length < 2) {
      throw new Error('A journal entry must have at least two lines (one debit and one credit).');
  }

  const newDocRef = doc(journalEntriesCollection);

  await runTransaction(db, async (transaction) => {
    // 1. Create the journal entry document
    transaction.set(newDocRef, {
      ...entryData,
      tenantId,
      date: serverTimestamp(),
    });

    // 2. Update account balances for each line
    for (const line of entryData.lines) {
      const accountRef = doc(db, 'accounts', line.accountId);
      const accountDoc = await transaction.get(accountRef);

      if (!accountDoc.exists()) {
        throw new Error(`Account with ID ${line.accountId} not found.`);
      }

      const accountData = accountDoc.data() as Omit<Account, 'id'>;
      let newBalance = accountData.balance;

      // Asset & Expense: Debit increases balance, Credit decreases
      // Liability, Equity, Income: Credit increases balance, Debit decreases
      const debitEffect = (accountData.type === 'asset' || accountData.type === 'expense') ? line.debit : -line.debit;
      const creditEffect = (accountData.type === 'asset' || accountData.type === 'expense') ? -line.credit : line.credit;

      newBalance += debitEffect + creditEffect;
      
      transaction.update(accountRef, { balance: newBalance });
    }
  });

  return {
    id: newDocRef.id,
    ...entryData,
    date: new Date().toISOString(),
    tenantId,
  };
}
