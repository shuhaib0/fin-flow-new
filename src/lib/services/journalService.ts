
'use client';

import { db } from '@/lib/firebase/config';
import type { JournalEntry } from '@/lib/types';
import { collection, addDoc, getDoc, serverTimestamp, writeBatch, doc, query, getDocs, Firestore, Transaction } from 'firebase/firestore';
import * as accountService from './accountService';


const getJournalCollection = (db: Firestore, tenantId: string) => collection(db, 'tenants', tenantId, 'journalEntries');

export async function getAllJournalEntries(tenantId: string): Promise<JournalEntry[]> {
  if (!db) throw new Error("Firestore is not initialized");
  const q = query(getJournalCollection(db, tenantId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as JournalEntry));
}


export async function addJournalEntry(
    entryData: Omit<JournalEntry, 'id' | 'date' | 'tenantId'>, 
    tenantId: string,
    firestore: Firestore,
    transaction: Transaction
): Promise<{id: string} & Omit<JournalEntry, 'id' | 'date' | 'tenantId'>> {
  
  const totalDebits = entryData.lines.reduce((sum, line) => sum + (line.debit || 0), 0);
  const totalCredits = entryData.lines.reduce((sum, line) => sum + (line.credit || 0), 0);

  if (Math.abs(totalDebits - totalCredits) > 0.001) {
    throw new Error('Transaction does not balance: Debits and Credits must be equal.');
  }
  
  if (entryData.lines.length < 2) {
      throw new Error('A journal entry must have at least two lines.');
  }
  
  // --- ALL READS MUST HAPPEN FIRST ---
  const accountRefs = entryData.lines.map(line => doc(firestore, 'tenants', tenantId, 'accounts', line.accountId));
  const accountDocs = await Promise.all(accountRefs.map(ref => transaction.get(ref)));

  for (const accountDoc of accountDocs) {
    if (!accountDoc.exists()) {
        const missingId = entryData.lines[accountDocs.indexOf(accountDoc)].accountId;
        throw new Error(`Account with ID ${missingId} not found.`);
    }
  }

  // --- ALL WRITES HAPPEN AFTER READS ---
  
  // 1. Create new journal entry
  const newEntryRef = doc(getJournalCollection(firestore, tenantId));
  const newEntryData = {
    ...entryData,
    date: new Date().toISOString(),
    tenantId,
    createdAt: serverTimestamp(),
  };
  transaction.set(newEntryRef, newEntryData);
  
  // 2. Update account balances
  for (let i = 0; i < entryData.lines.length; i++) {
    const line = entryData.lines[i];
    const accountDoc = accountDocs[i];
    const account = accountDoc.data();
    const accountRef = accountRefs[i];

    const debitEffect = (account.type === 'asset' || account.type === 'expense') ? (line.debit || 0) : -(line.debit || 0);
    const creditEffect = (account.type === 'asset' || account.type === 'expense') ? -(line.credit || 0) : (line.credit || 0);
    const newBalance = account.balance + debitEffect + creditEffect;
    
    transaction.update(accountRef, { balance: newBalance });
  }

  return { id: newEntryRef.id, ...entryData };
}
