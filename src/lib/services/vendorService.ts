
'use client';

import { db } from '@/lib/firebase/config';
import type { Vendor } from '@/lib/types';
import { collection, query, getDocs, addDoc, doc, getDoc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';

const getVendorsCollection = (tenantId: string) => collection(db!, 'tenants', tenantId, 'vendors');

export async function getAllVendors(tenantId: string): Promise<Vendor[]> {
  if (!db) {
    // Return mock data if db is not initialized
    const { vendors } = await import('@/lib/data');
    return vendors.filter(v => v.tenantId === tenantId);
  }
  const q = query(getVendorsCollection(tenantId));
  const querySnapshot = await getDocs(q);
  if (querySnapshot.empty) {
      // Return mock data if firestore collection is empty
      const { vendors } = await import('@/lib/data');
      return vendors.filter(v => v.tenantId === tenantId);
  }
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vendor));
}

export async function getVendorById(vendorId: string, tenantId: string): Promise<Vendor | null> {
  if (!db) throw new Error("Firestore is not initialized");
  const docRef = doc(getVendorsCollection(tenantId), vendorId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Vendor;
  }
  return null;
}

export async function addVendor(vendorData: Omit<Vendor, 'id' | 'createdAt' | 'updatedAt' | 'tenantId'>, tenantId: string): Promise<Vendor> {
    if (!db) throw new Error("Firestore is not initialized");
    const docRef = await addDoc(getVendorsCollection(tenantId), {
        ...vendorData,
        tenantId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });
    return { id: docRef.id, ...vendorData, tenantId, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
}
