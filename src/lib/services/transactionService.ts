
import { db } from '@/lib/firebase/config';
import { collection, addDoc, getDocs, query, where, serverTimestamp, doc, getDoc } from 'firebase/firestore';
import type { Transaction } from '@/lib/types';

if (!db) {
  throw new Error("Firebase is not initialized");
}

const transactionsCollection = collection(db, 'transactions');

export async function getAllTransactions(tenantId: string): Promise<Transaction[]> {
  const q = query(transactionsCollection, where('tenantId', '==', tenantId));
  const querySnapshot = await getDocs(q);
  const transactions = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
  return transactions.sort((a, b) => {
    const dateA = (a.date as any).toDate ? (a.date as any).toDate() : new Date(a.date);
    const dateB = (b.date as any).toDate ? (b.date as any).toDate() : new Date(b.date);
    return dateB.getTime() - dateA.getTime();
  });
}

export async function addTransaction(transactionData: Omit<Transaction, 'id' | 'tenantId' | 'date'>, tenantId: string): Promise<Transaction> {
  const newTransactionData = {
    ...transactionData,
    tenantId,
    date: serverTimestamp(),
  };
  
  const docRef = await addDoc(transactionsCollection, newTransactionData);
  const newDoc = await getDoc(docRef);

  // In a real app, you'd also update account balances here within a transaction.
  
  return { id: newDoc.id, ...newDoc.data() } as Transaction;
}
