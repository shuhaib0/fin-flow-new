
'use client';

import { db } from '@/lib/firebase/config';
import type { JournalEntry } from '@/lib/types';
import { collection, addDoc, getDoc, serverTimestamp, writeBatch, doc, query, getDocs } from 'firebase/firestore';
import * as accountService from './accountService';


const getJournalCollection = (tenantId: string) => collection(db!, 'tenants', tenantId, 'journalEntries');

export async function getAllJournalEntries(tenantId: string): Promise<JournalEntry[]> {
  if (!db) throw new Error("Firestore is not initialized");
  const q = query(getJournalCollection(tenantId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as JournalEntry));
}


export async function addJournalEntry(entryData: Omit<JournalEntry, 'id' | 'date' | 'tenantId'>, tenantId: string): Promise<JournalEntry> {
  if (!db) throw new Error("Firestore is not initialized");

  const totalDebits = entryData.lines.reduce((sum, line) => sum + (line.debit || 0), 0);
  const totalCredits = entryData.lines.reduce((sum, line) => sum + (line.credit || 0), 0);

  if (Math.abs(totalDebits - totalCredits) > 0.001) {
    throw new Error('Transaction does not balance: Debits and Credits must be equal.');
  }
  
  if (entryData.lines.length < 2) {
      throw new Error('A journal entry must have at least two lines.');
  }

  const batch = writeBatch(db);

  // Create new journal entry
  const newEntryRef = doc(getJournalCollection(tenantId));
  const newEntryData = {
    ...entryData,
    date: new Date().toISOString(),
    tenantId,
    createdAt: serverTimestamp(),
  };
  batch.set(newEntryRef, newEntryData);
  
  // Update account balances
  const allAccounts = await accountService.getAllAccounts(tenantId);
  const accountMap = new Map(allAccounts.map(acc => [acc.id, acc]));
  
  for (const line of entryData.lines) {
      const account = accountMap.get(line.accountId);
      if (account) {
          const accountRef = doc(db, 'tenants', tenantId, 'accounts', line.accountId);
          const debitEffect = (account.type === 'asset' || account.type === 'expense') ? (line.debit || 0) : -(line.debit || 0);
          const creditEffect = (account.type === 'asset' || account.type === 'expense') ? -(line.credit || 0) : (line.credit || 0);
          const newBalance = account.balance + debitEffect + creditEffect;
          batch.update(accountRef, { balance: newBalance });
      }
  }

  await batch.commit();
  
  const newDoc = await getDoc(newEntryRef);

  return { id: newDoc.id, ...newDoc.data() } as JournalEntry;
}
