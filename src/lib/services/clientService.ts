
'use client';

import { db } from '@/lib/firebase/config';
import type { Client, ClientStatus } from '@/lib/types';
import { collection, query, where, getDocs, addDoc, doc, getDoc, updateDoc, deleteDoc, serverTimestamp, writeBatch } from 'firebase/firestore';

const getClientsCollection = (tenantId: string) => collection(db!, 'tenants', tenantId, 'clients');

export async function getAllClients(tenantId: string): Promise<Client[]> {
  if (!db) throw new Error("Firestore is not initialized");
  const q = query(getClientsCollection(tenantId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Client));
}

export async function getClientById(clientId: string, tenantId: string): Promise<Client | null> {
  if (!db) throw new Error("Firestore is not initialized");
  const docRef = doc(getClientsCollection(tenantId), clientId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Client;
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
    return { id: newClientDoc.id, ...newClientDoc.data() } as Client;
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
