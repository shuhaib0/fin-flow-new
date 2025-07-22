
'use client';

import { db } from '@/lib/firebase/config';
import { collection, addDoc, getDocs, query, where, serverTimestamp, doc, getDoc, Timestamp, writeBatch, updateDoc } from 'firebase/firestore';
import type { Transaction, Account } from '@/lib/types';

if (!db) {
  throw new Error("Firebase is not initialized");
}

const transactionsCollection = collection(db, 'transactions');
const accountsCollection = collection(db, 'accounts');

const toTransaction = (doc: any): Transaction => {
    const data = doc.data();
    return {
        id: doc.id,
        ...data,
        date: (data.date as Timestamp).toDate().toISOString(),
    } as Transaction;
};


export async function getAllTransactions(tenantId: string): Promise<Transaction[]> {
  const q = query(transactionsCollection, where('tenantId', '==', tenantId));
  const querySnapshot = await getDocs(q);
  const transactions = querySnapshot.docs.map(toTransaction);
  
  // Correctly sort by date, descending
  return transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function addTransaction(transactionData: Omit<Transaction, 'id' | 'tenantId' | 'date'>, tenantId: string): Promise<Transaction> {
    if (!db) throw new Error("Firestore not initialized");

    const batch = writeBatch(db);

    // 1. Create the new transaction document
    const newTransactionRef = doc(transactionsCollection);
    batch.set(newTransactionRef, {
        ...transactionData,
        tenantId,
        date: serverTimestamp(),
    });

    // 2. Update account balances
    const amount = transactionData.amount;
    const categoryAccountRef = doc(db, 'accounts', transactionData.accountId);
    const paymentAccountRef = doc(db, 'accounts', transactionData.paymentAccountId);

    const categoryAccountDoc = await getDoc(categoryAccountRef);
    if (!categoryAccountDoc.exists() || categoryAccountDoc.data().tenantId !== tenantId) {
        throw new Error("Category account not found or permission denied.");
    }
    const categoryAccount = categoryAccountDoc.data() as Account;

    // For an expense, the expense account balance increases (debit), and asset account decreases (credit)
    // For income, the income account balance increases (credit), and asset account increases (debit)
    const categoryBalanceChange = categoryAccount.type === 'expense' ? amount : -amount; // Expenses are debits (positive), Incomes are credits (negative) in accounting, but for simplicity we'll just track magnitude.
    const paymentBalanceChange = categoryAccount.type === 'expense' ? -amount : amount;

    batch.update(categoryAccountRef, { balance: categoryAccount.balance + categoryBalanceChange });
    
    const paymentAccountDoc = await getDoc(paymentAccountRef);
    if (!paymentAccountDoc.exists()) {
       throw new Error("Payment account not found.");
    }
    const paymentAccount = paymentAccountDoc.data() as Account;
    batch.update(paymentAccountRef, { balance: paymentAccount.balance + paymentBalanceChange });


    await batch.commit();

    const newDoc = await getDoc(newTransactionRef);
    return toTransaction(newDoc);
}
