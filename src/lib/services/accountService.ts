
'use client';

import { db } from '@/lib/firebase/config';
import { collection, addDoc, getDocs, query, where, serverTimestamp, writeBatch, Timestamp, doc } from 'firebase/firestore';
import type { Account, AccountType } from '@/lib/types';

if (!db) {
  throw new Error("Firebase is not initialized");
}

const accountsCollection = collection(db, 'accounts');

const toAccount = (doc: any): Account => {
    const data = doc.data();
    return {
        id: doc.id,
        ...data,
        createdAt: (data.createdAt as Timestamp).toDate().toISOString(),
    } as Account;
};

export async function getAllAccounts(tenantId: string): Promise<Account[]> {
  const q = query(accountsCollection, where('tenantId', '==', tenantId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(toAccount);
}

export async function addAccount(accountData: Omit<Account, 'id' | 'createdAt'>, tenantId: string): Promise<Account> {
    const now = serverTimestamp();
    const docRef = await addDoc(accountsCollection, {
        ...accountData,
        tenantId,
        createdAt: now,
    });
    return { id: docRef.id, ...accountData, createdAt: new Date().toISOString() };
}

export async function createDefaultChartOfAccounts(tenantId: string): Promise<void> {
    if (!db) {
        throw new Error("Firebase is not initialized");
    }
    const batch = writeBatch(db);

    const defaultAccounts: Omit<Account, 'id' | 'tenantId' | 'createdAt'>[] = [
      // Assets
      { name: 'Cash', type: 'asset', subtype: 'Cash', balance: 10000, currency: 'USD' },
      { name: 'Accounts Receivable', type: 'asset', subtype: 'Accounts Receivable', balance: 5000, currency: 'USD' },
      
      // Liabilities
      { name: 'Accounts Payable', type: 'liability', subtype: 'Accounts Payable', balance: 2000, currency: 'USD' },
      
      // Equity
      { name: 'Owner\'s Equity', type: 'equity', subtype: 'Retained Earnings', balance: 13000, currency: 'USD' },
      
      // Income
      { name: 'Consulting Income', type: 'income', subtype: 'Consulting', balance: 0, currency: 'USD' },
      { name: 'Software Sales', type: 'income', subtype: 'Software', balance: 0, currency: 'USD' },
      { name: 'Other Income', type: 'income', subtype: 'Other', balance: 0, currency: 'USD' },

      // Expenses
      { name: 'Software', type: 'expense', subtype: 'Software', balance: 0, currency: 'USD' },
      { name: 'Office Supplies', type: 'expense', subtype: 'Office', balance: 0, currency: 'USD' },
      { name: 'Travel', type: 'expense', subtype: 'Travel', balance: 0, currency: 'USD' },
      { name: 'Marketing', type: 'expense', subtype: 'Marketing', balance: 0, currency: 'USD' },
      { name: 'Salaries', type: 'expense', subtype: 'Salaries', balance: 0, currency: 'USD' },
      { name: 'Miscellaneous', type: 'expense', subtype: 'Miscellaneous', balance: 0, currency: 'USD' },
    ];

    defaultAccounts.forEach(account => {
        const newDocRef = doc(accountsCollection);
        batch.set(newDocRef, {
            ...account,
            tenantId,
            createdAt: serverTimestamp(),
        });
    });

    await batch.commit();
}
