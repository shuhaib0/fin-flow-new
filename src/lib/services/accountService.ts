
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
    const createdAt = data.createdAt as Timestamp;
    return {
        id: doc.id,
        ...data,
        createdAt: createdAt ? createdAt.toDate().toISOString() : new Date().toISOString(),
    } as Account;
};

export async function getAllAccounts(tenantId: string): Promise<Account[]> {
  const q = query(accountsCollection, where('tenantId', '==', tenantId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(toAccount);
}

export async function addAccount(accountData: Omit<Account, 'id' | 'createdAt' | 'tenantId'>, tenantId: string): Promise<Account> {
    const docRef = await addDoc(accountsCollection, {
        ...accountData,
        tenantId,
        createdAt: serverTimestamp(),
    });
    return { id: docRef.id, ...accountData, tenantId, createdAt: new Date().toISOString() };
}

export async function createDefaultChartOfAccounts(tenantId: string): Promise<void> {
    if (!db) {
        throw new Error("Firebase is not initialized");
    }
    const batch = writeBatch(db);

    const defaultAccounts: Omit<Account, 'id' | 'createdAt' | 'tenantId'>[] = [
      // Assets (1000-1999)
      { name: 'Cash', accountNumber: '1010', type: 'asset', subtype: 'Cash', balance: 10000, currency: 'USD', inactive: false },
      { name: 'Accounts Receivable', accountNumber: '1200', type: 'asset', subtype: 'Accounts Receivable', balance: 5000, currency: 'USD', inactive: false },
      
      // Liabilities (2000-2999)
      { name: 'Accounts Payable', accountNumber: '2010', type: 'liability', subtype: 'Accounts Payable', balance: 2000, currency: 'USD', inactive: false },
      
      // Equity (3000-3999)
      { name: 'Owner\'s Equity', accountNumber: '3000', type: 'equity', subtype: 'Retained Earnings', balance: 13000, currency: 'USD', inactive: false },
      
      // Income (4000-4999)
      { name: 'Consulting Income', accountNumber: '4000', type: 'income', subtype: 'Consulting', balance: 0, currency: 'USD', inactive: false },
      { name: 'Software Sales', accountNumber: '4010', type: 'income', subtype: 'Software', balance: 0, currency: 'USD', inactive: false },
      { name: 'Other Income', accountNumber: '4900', type: 'income', subtype: 'Other', balance: 0, currency: 'USD', inactive: false },

      // Expenses (5000-5999)
      { name: 'Software', accountNumber: '5010', type: 'expense', subtype: 'Software', balance: 0, currency: 'USD', inactive: false },
      { name: 'Office Supplies', accountNumber: '5020', type: 'expense', subtype: 'Office', balance: 0, currency: 'USD', inactive: false },
      { name: 'Travel', accountNumber: '5030', type: 'expense', subtype: 'Travel', balance: 0, currency: 'USD', inactive: false },
      { name: 'Marketing', accountNumber: '5040', type: 'expense', subtype: 'Marketing', balance: 0, currency: 'USD', inactive: false },
      { name: 'Salaries', accountNumber: '5050', type: 'expense', subtype: 'Salaries', balance: 0, currency: 'USD', inactive: false },
      { name: 'Miscellaneous', accountNumber: '5900', type: 'expense', subtype: 'Miscellaneous', balance: 0, currency: 'USD', inactive: false },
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
