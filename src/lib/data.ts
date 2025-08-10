
import type { Client, Invoice, Quotation, Proposal, Account, AppUser, JournalEntry, CatalogItem, Role } from './types';
import { subDays, addDays } from 'date-fns';

const now = new Date();

// All mock data is removed from this file.
// The application now uses live data from Firebase services.

export let roles: Role[] = [];
export let users: AppUser[] = [];
export let clients: Client[] = [];
export let accounts: Account[] = [];
export let invoices: Invoice[] = [];
export let journalEntries: JournalEntry[] = [];
export let quotations: Quotation[] = [];
export let proposals: Proposal[] = [];
export let catalogItems: CatalogItem[] = [];
