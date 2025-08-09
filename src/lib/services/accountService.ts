
'use client';

import type { Account } from '@/lib/types';
import { accounts as mockAccounts } from '@/lib/data';

// MOCK SERVICE
let accounts = [...mockAccounts];

export async function getAllAccounts(tenantId: string): Promise<Account[]> {
  // In a real app, this would query Firestore based on tenantId
  return Promise.resolve(accounts);
}

export async function addAccount(accountData: Omit<Account, 'id' | 'createdAt' | 'tenantId'>, tenantId: string): Promise<Account> {
  const newAccount: Account = {
    id: `acc-${Date.now()}`,
    ...accountData,
    balance: 0,
    inactive: false,
    createdAt: new Date().toISOString(),
    tenantId,
  };
  accounts.push(newAccount);
  return Promise.resolve(newAccount);
}

export async function createDefaultChartOfAccounts(tenantId: string): Promise<void> {
    // This is a mock function. In a real scenario, it would populate Firestore.
    console.log(`Creating default accounts for tenant ${tenantId}`);
    return Promise.resolve();
}
