
'use client';

import { db } from '@/lib/firebase/config';
import type { Proposal, ProposalFormData } from '@/lib/types';
import { collection, query, getDocs, addDoc, doc, getDoc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import * as clientService from './clientService';

const getProposalsCollection = (tenantId: string) => collection(db!, 'tenants', tenantId, 'proposals');

export async function getAllProposals(tenantId: string): Promise<Proposal[]> {
    if (!db) throw new Error("Firestore is not initialized");
    const q = query(getProposalsCollection(tenantId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Proposal));
}

export async function addProposal(proposalData: ProposalFormData, tenantId: string): Promise<Proposal> {
    if (!db) throw new Error("Firestore is not initialized");
    
    const client = await clientService.getClientById(proposalData.clientId, tenantId);
    if (!client) {
      throw new Error('Client not found.');
    }

    const totalAmount = proposalData.items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);

    const newProposalData = {
        tenantId,
        proposalNumber: `PROP-${Date.now().toString().slice(-6)}`,
        clientId: client.id,
        client: { id: client.id, companyName: client.companyName, email: client.contacts[0].email, address: client.address },
        ...proposalData,
        issueDate: proposalData.issueDate.toISOString(),
        validUntilDate: proposalData.validUntilDate.toISOString(),
        totalAmount,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    };
    
    const docRef = await addDoc(getProposalsCollection(tenantId), newProposalData);
    const newDoc = await getDoc(docRef);
    return { id: newDoc.id, ...newDoc.data() } as Proposal;
}

export async function updateProposal(proposalId: string, updatedData: Partial<ProposalFormData>, tenantId: string): Promise<void> {
    if (!db) throw new Error("Firestore is not initialized");
    const docRef = doc(getProposalsCollection(tenantId), proposalId);
    await updateDoc(docRef, { ...updatedData, updatedAt: serverTimestamp() });
}

export async function deleteProposal(proposalId: string, tenantId: string): Promise<void> {
    if (!db) throw new Error("Firestore is not initialized");
    const docRef = doc(getProposalsCollection(tenantId), proposalId);
    await deleteDoc(docRef);
}
