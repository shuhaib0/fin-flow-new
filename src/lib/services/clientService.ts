
'use client';

import { db } from '@/lib/firebase/config';
import { collection, addDoc, getDocs, query, where, serverTimestamp, doc, getDoc, updateDoc, Timestamp } from 'firebase/firestore';
import type { Client } from '@/lib/types';

if (!db) {
  throw new Error("Firebase is not initialized");
}

const clientsCollection = collection(db, 'clients');

const toClient = (docSnapshot: any): Client => {
    const data = docSnapshot.data();
    return {
        id: docSnapshot.id,
        ...data,
        createdAt: data.createdAt ? (data.createdAt as Timestamp).toDate().toISOString() : new Date().toISOString(),
        updatedAt: data.updatedAt ? (data.updatedAt as Timestamp).toDate().toISOString() : new Date().toISOString(),
        lastActivity: data.lastActivity ? (data.lastActivity as Timestamp).toDate().toISOString() : undefined,
    } as Client;
};

// Function to get all clients for a specific tenant
export async function getAllClients(tenantId: string): Promise<Client[]> {
  const q = query(clientsCollection, where('tenantId', '==', tenantId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(toClient);
}

// Function to get a single client by ID, ensuring it belongs to the tenant
export async function getClientById(clientId: string, tenantId: string): Promise<Client | null> {
    const docRef = doc(db, 'clients', clientId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists() && docSnap.data().tenantId === tenantId) {
        return toClient(docSnap);
    } else {
        return null; // Or throw an error, depending on desired behavior
    }
}

// Function to add a new client for a tenant
export async function addClient(clientData: Omit<Client, 'id' | 'createdAt' | 'updatedAt' | 'lastActivity' | 'tenantId'>, tenantId: string): Promise<Client> {
    const now = serverTimestamp();
    const docRef = await addDoc(clientsCollection, {
        ...clientData,
        tenantId,
        totalRevenue: 0,
        createdAt: now,
        updatedAt: now,
        lastActivity: now,
    });
    const newClientDoc = await getDoc(docRef);
    return toClient(newClientDoc);
}

// Function to update an existing client
export async function updateClient(clientId: string, updatedData: Partial<Client>, tenantId: string): Promise<void> {
    const docRef = doc(db, 'clients', clientId);

    // Security check: ensure the document belongs to the tenant before updating
    const currentDoc = await getDoc(docRef);
    if (!currentDoc.exists() || currentDoc.data().tenantId !== tenantId) {
        throw new Error("Client not found or permission denied.");
    }
    
    await updateDoc(docRef, {
        ...updatedData,
        updatedAt: serverTimestamp(),
        lastActivity: serverTimestamp(),
    });
}
