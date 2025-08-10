
'use client';

import { db } from '@/lib/firebase/config';
import type { Client, ClientStatus } from '@/lib/types';
import { collection, query, where, getDocs, addDoc, doc, getDoc, updateDoc, deleteDoc, serverTimestamp, Timestamp } from 'firebase/firestore';

const getClientsCollection = (tenantId: string) => collection(db!, 'tenants', tenantId, 'clients');

export async function getAllClients(tenantId: string): Promise<Client[]> {
  if (!db) throw new Error("Firestore is not initialized");
  const q = query(getClientsCollection(tenantId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => {
      const data = doc.data();
      // Convert Firestore Timestamps to ISO strings
      return { 
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate?.().toISOString() || new Date().toISOString(),
          updatedAt: data.updatedAt?.toDate?.().toISOString() || new Date().toISOString(),
          lastActivity: data.lastActivity?.toDate?.().toISOString() || new Date().toISOString(),
      } as Client;
  });
}

export async function getClientById(clientId: string, tenantId: string): Promise<Client | null> {
  if (!db) throw new Error("Firestore is not initialized");
  const docRef = doc(getClientsCollection(tenantId), clientId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    const data = docSnap.data();
    return { 
        id: docSnap.id, 
        ...data,
        createdAt: data.createdAt?.toDate?.().toISOString(),
        updatedAt: data.updatedAt?.toDate?.().toISOString(),
        lastActivity: data.lastActivity?.toDate?.().toISOString(),
    } as Client;
  }
  return null;
}

export async function addClient(clientData: Omit<Client, 'id' | 'createdAt' | 'updatedAt' | 'lastActivity' | 'tenantId'>, tenantId: string): Promise<Client> {
    if (!db) throw new Error("Firestore is not initialized");
    const docRef = await addDoc(getClientsCollection(tenantId), {
        ...clientData,
        tenantId,
        totalRevenue: 0,
        balance: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastActivity: serverTimestamp(),
    });
    const newClientDoc = await getDoc(docRef);
    const data = newClientDoc.data();
    return { 
        id: newClientDoc.id, 
        ...data,
        createdAt: (data?.createdAt as Timestamp).toDate().toISOString(),
        updatedAt: (data?.updatedAt as Timestamp).toDate().toISOString(),
        lastActivity: (data?.lastActivity as Timestamp).toDate().toISOString(),
    } as Client;
}

export async function updateClient(clientId: string, updatedData: Partial<Client>, tenantId: string): Promise<void> {
    if (!db) throw new Error("Firestore is not initialized");
    const docRef = doc(getClientsCollection(tenantId), clientId);
    await updateDoc(docRef, { ...updatedData, updatedAt: serverTimestamp(), lastActivity: serverTimestamp() });
}

export async function updateClientStatus(clientId: string, status: ClientStatus, tenantId: string): Promise<void> {
    if (!db) throw new Error("Firestore is not initialized");
    const docRef = doc(getClientsCollection(tenantId), clientId);
    await updateDoc(docRef, { status, updatedAt: serverTimestamp(), lastActivity: serverTimestamp() });
}

export async function deleteClient(clientId: string, tenantId: string): Promise<void> {
    if (!db) throw new Error("Firestore is not initialized");
    const docRef = doc(getClientsCollection(tenantId), clientId);
    await deleteDoc(docRef);
}
