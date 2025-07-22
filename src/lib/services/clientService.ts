
'use client';

// MOCK SERVICE
import { clients as mockClients } from '@/lib/data';
import type { Client } from '@/lib/types';
import { subDays } from 'date-fns';

let clients = [...mockClients];

export async function getAllClients(tenantId: string): Promise<Client[]> {
  // In mock, we ignore tenantId
  return Promise.resolve(clients);
}

export async function getClientById(clientId: string, tenantId: string): Promise<Client | null> {
  const client = clients.find(c => c.id === clientId);
  return Promise.resolve(client || null);
}

export async function addClient(clientData: Omit<Client, 'id' | 'createdAt' | 'updatedAt' | 'lastActivity' | 'tenantId'>, tenantId: string): Promise<Client> {
    const newClient: Client = {
      ...clientData,
      id: String(clients.length + 1),
      tenantId: tenantId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastActivity: new Date().toISOString(),
      totalRevenue: 0,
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
