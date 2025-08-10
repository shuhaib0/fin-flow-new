
'use client';

import { db } from '@/lib/firebase/config';
import type { Account } from '@/lib/types';
import { collection, query, getDocs, addDoc, serverTimestamp, writeBatch, doc } from 'firebase/firestore';

const getAccountsCollection = (tenantId: string) => collection(db!, 'tenants', tenantId, 'accounts');

export async function getAllAccounts(tenantId: string): Promise<Account[]> {
  if (!db) throw new Error("Firestore is not initialized");
  const q = query(getAccountsCollection(tenantId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Account));
}

export async function addAccount(accountData: Omit<Account, 'id' | 'createdAt' | 'tenantId'>, tenantId: string): Promise<Account> {
  if (!db) throw new Error("Firestore is not initialized");
  const docRef = await addDoc(getAccountsCollection(tenantId), {
    ...accountData,
    tenantId,
    createdAt: serverTimestamp(),
  });
  return { id: docRef.id, ...accountData, tenantId, createdAt: new Date().toISOString() } as Account;
}

const defaultAccounts: Omit<Account, 'id' | 'createdAt' | 'tenantId' | 'balance'>[] = [
    // Assets (1000-1999)
    { name: 'Cash', accountNumber: '1010', type: 'asset', subtype: 'Cash', currency: 'USD', inactive: false },
    { name: 'Accounts Receivable', accountNumber: '1200', type: 'asset', subtype: 'Accounts Receivable', currency: 'USD', inactive: false },
    
    // Liabilities (2000-2999)
    { name: 'Accounts Payable', accountNumber: '2010', type: 'liability', subtype: 'Accounts Payable', currency: 'USD', inactive: false },
    
    // Equity (3000-3999)
    { name: 'Owner\'s Equity', accountNumber: '3000', type: 'equity', subtype: 'Retained Earnings', currency: 'USD', inactive: false },
    
    // Income (4000-4999)
    { name: 'Consulting Income', accountNumber: '4000', type: 'income', subtype: 'Consulting', currency: 'USD', inactive: false },
    { name: 'Other Income', accountNumber: '4900', type: 'income', subtype: 'Other Income', currency: 'USD', inactive: false },
    
    // Expenses (5000-5999)
    { name: 'Software', accountNumber: '5010', type: 'expense', subtype: 'Software', currency: 'USD', inactive: false },
    { name: 'Travel', accountNumber: '5020', type: 'expense', subtype: 'Travel', currency: 'USD', inactive: false },
    { name: 'Office Supplies', accountNumber: '5030', type: 'expense', subtype: 'Office', currency: 'USD', inactive: false },
    { name: 'Marketing', accountNumber: '5040', type: 'expense', subtype: 'Marketing', currency: 'USD', inactive: false },
    { name: 'Other Expenses', accountNumber: '5900', type: 'expense', subtype: 'Other Expense', currency: 'USD', inactive: false },
];


export async function createDefaultChartOfAccounts(tenantId: string): Promise<void> {
    if (!db) throw new Error("Firestore is not initialized");
    const batch = writeBatch(db);
    const accountsCollection = getAccountsCollection(tenantId);
    
    defaultAccounts.forEach(accountData => {
        const docRef = doc(accountsCollection); // Corrected line
        batch.set(docRef, { ...accountData, balance: 0, createdAt: serverTimestamp() });
    });

    await batch.commit();
    console.log(`Created default accounts for tenant ${tenantId}`);
}
