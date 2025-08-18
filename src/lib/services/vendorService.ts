
'use client';

import { db } from '@/lib/firebase/config';
import type { Vendor } from '@/lib/types';
import { collection, query, getDocs, addDoc, doc, getDoc, updateDoc, deleteDoc, serverTimestamp, Timestamp } from 'firebase/firestore';

const getVendorsCollection = (tenantId: string) => collection(db!, 'tenants', tenantId, 'vendors');

export async function getAllVendors(tenantId: string): Promise<Vendor[]> {
  if (!db) {
    // Return mock data if db is not initialized
    const { vendors } = await import('@/lib/data');
    return vendors.filter(v => v.tenantId === tenantId);
  }
  const q = query(getVendorsCollection(tenantId));
  const querySnapshot = await getDocs(q);
  
  // This part ensures mock data is used if firestore is empty, helpful for new setups
  if (querySnapshot.empty) {
      const { vendors } = await import('@/lib/data');
      return vendors.filter(v => v.tenantId === tenantId);
  }
  return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return { 
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate?.().toISOString() || new Date().toISOString(),
          updatedAt: data.updatedAt?.toDate?.().toISOString() || new Date().toISOString(),
      } as Vendor
  });
}

export async function getVendorById(vendorId: string, tenantId: string): Promise<Vendor | null> {
  if (!db) throw new Error("Firestore is not initialized");
  const docRef = doc(getVendorsCollection(tenantId), vendorId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    const data = docSnap.data();
    return { 
        id: docSnap.id, 
        ...data,
        createdAt: data.createdAt?.toDate?.().toISOString(),
        updatedAt: data.updatedAt?.toDate?.().toISOString(),
    } as Vendor;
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
    const newDoc = await getDoc(docRef);
    const data = newDoc.data();
    return { 
        id: newDoc.id, 
        ...vendorData, 
        tenantId, 
        createdAt: (data?.createdAt as Timestamp).toDate().toISOString(),
        updatedAt: (data?.updatedAt as Timestamp).toDate().toISOString(),
    };
}
