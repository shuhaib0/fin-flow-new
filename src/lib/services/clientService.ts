
'use client';

import type { Client, ClientStatus } from '@/lib/types';
import { clients as mockClients } from '@/lib/data';

// MOCK SERVICE
let clients = [...mockClients];

export async function getAllClients(tenantId: string): Promise<Client[]> {
  return Promise.resolve(clients);
}

export async function getClientById(clientId: string, tenantId: string): Promise<Client | null> {
  const client = clients.find(c => c.id === clientId && c.tenantId === tenantId);
  return Promise.resolve(client || null);
}

export async function addClient(clientData: Omit<Client, 'id' | 'createdAt' | 'updatedAt' | 'lastActivity' | 'tenantId'>, tenantId: string): Promise<Client> {
    const newClient: Client = {
        id: `client-${Date.now()}`,
        tenantId,
        ...clientData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastActivity: new Date().toISOString(),
        totalRevenue: 0,
        balance: 0,
    };
    clients.push(newClient);
    return Promise.resolve(newClient);
}

export async function updateClient(clientId: string, updatedData: Partial<Client>, tenantId: string): Promise<void> {
    clients = clients.map(c => 
        c.id === clientId 
        ? { ...c, ...updatedData, updatedAt: new Date().toISOString(), lastActivity: new Date().toISOString() } 
        : c
    );
    return Promise.resolve();
}

export async function updateClientStatus(clientId: string, status: ClientStatus, tenantId: string): Promise<void> {
    clients = clients.map(c => 
        c.id === clientId && c.tenantId === tenantId
        ? { ...c, status, updatedAt: new Date().toISOString(), lastActivity: new Date().toISOString() } 
        : c
    );
    return Promise.resolve();
}


export async function deleteClient(clientId: string, tenantId: string): Promise<void> {
    clients = clients.filter(c => c.id !== clientId);
    return Promise.resolve();
}
