
'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import withAuth from "@/components/auth/withAuth";
import { MoreHorizontal, Receipt, Upload } from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { TransactionActions } from '@/components/transactions/transaction-actions';
import type { JournalEntry, Account, AccountType } from '@/lib/types';
import { TransactionDetailSheet } from '@/components/transactions/transaction-detail-sheet';
import { useAuth } from '@/context/AuthContext';
import * as journalService from '@/lib/services/journalService';
import * as accountService from '@/lib/services/accountService';
import { Skeleton } from '@/components/ui/skeleton';

function BillsPage() {
    const { appUser } = useAuth();
    const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
    const [isSheetOpen, setIsSheetOpen] = useState(false);

    useEffect(() => {
        async function fetchData() {
            if (!appUser?.tenantId) return;
            try {
                setLoading(true);
                const [fetchedAccounts, fetchedJournalEntries] = await Promise.all([
                    accountService.getAllAccounts(appUser.tenantId),
                    journalService.getAllJournalEntries(appUser.tenantId),
                ]);
                setAccounts(fetchedAccounts);
                setJournalEntries(fetchedJournalEntries);
            } catch (error) {
                console.error("Failed to fetch bills data:", error);
            } finally {
                setLoading(false);
            }
        }
        if (appUser?.tenantId) {
            fetchData();
        }
    }, [appUser]);

    const expenseEntries = useMemo(() => {
        return journalEntries.filter(entry => {
            return entry.lines.some(line => {
                const account = accounts.find(a => a.id === line.accountId);
                return account?.type === 'expense';
            });
        });
    }, [journalEntries, accounts]);

    const accountMap = useMemo(() => new Map(accounts.map(acc => [acc.id, acc])), [accounts]);

    const getExpenseDetails = (entry: typeof journalEntries[0]) => {
        const expenseLine = entry.lines.find(line => accountMap.get(line.accountId)?.type === 'expense');
        const categoryAccount = accountMap.get(expenseLine?.accountId || '');

        return {
            vendor: entry.description.includes('Invoice') ? entry.description.split('for ')[1] : entry.description,
            category: categoryAccount?.subtype || 'Unknown',
            amount: expenseLine?.debit || 0,
            status: 'Paid', // Mock status
            dueDate: 'N/A', // Mock due date
            document: entry.referenceType === 'invoice' ? entry.referenceId : 'Expense'
        };
    };
    
    const getEntryDisplayInfo = (entry: JournalEntry): { amount: number; type: 'income' | 'expense' | 'transfer', category: string, categoryType: AccountType | null } => {
        const expenseLine = entry.lines.find(line => accountMap.get(line.accountId)?.type === 'expense' && line.debit > 0);
        if (expenseLine) {
            const account = accountMap.get(expenseLine.accountId);
            const category = account?.subtype || 'Expense';
            const categoryType = 'expense';
            return { amount: expenseLine.debit, type: 'expense', category, categoryType };
        }
        // Fallback for other types if needed
        const firstDebit = entry.lines.find(line => line.debit > 0);
        return { amount: firstDebit?.debit || 0, type: 'transfer', category: 'Transfer', categoryType: null };
    };

    const handleViewDetails = (entry: JournalEntry) => {
        setSelectedEntry(entry);
        setIsSheetOpen(true);
    };

    return (
        <>
        <div className="flex flex-col gap-8">
            <div className="flex items-center justify-between">
                <div>
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                    <Receipt className="size-7" />
                    Bills & Expenses
                </h1>
                <p className="text-muted-foreground">Manage your upcoming bills and recorded expenses.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline"><Upload className="mr-2" /> Upload Bill</Button>
                    <TransactionActions accounts={accounts} onAddTransaction={() => {}} />
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Payables</CardTitle>
                </CardHeader>
                <CardContent>
                     {loading ? (
                         <div className="space-y-2">
                             <Skeleton className="h-12 w-full" />
                             <Skeleton className="h-12 w-full" />
                             <Skeleton className="h-12 w-full" />
                         </div>
                     ) : (
                         <div className="rounded-md border">
                            <Table>
                            <TableHeader>
                                <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Vendor</TableHead>
                                <TableHead>Doc</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Due</TableHead>
                                 <TableHead><span className="sr-only">Actions</span></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {expenseEntries.length > 0 ? (
                                expenseEntries.map((entry) => {
                                    const details = getExpenseDetails(entry);
                                    return (
                                        <TableRow key={entry.id}>
                                        <TableCell>{format(new Date(entry.date), 'PPP')}</TableCell>
                                        <TableCell>{details.vendor}</TableCell>
                                        <TableCell>{details.document}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline">{details.category}</Badge>
                                        </TableCell>
                                        <TableCell className="text-right font-mono">${details.amount.toFixed(2)}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className={cn('bg-green-100 text-green-800 border-green-200')}>
                                               {details.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{details.dueDate}</TableCell>
                                        <TableCell>
                                            <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 w-8 p-0">
                                                <span className="sr-only">Open menu</span>
                                                <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onSelect={() => handleViewDetails(entry)}>View Details</DropdownMenuItem>
                                                <DropdownMenuItem>Mark as Paid</DropdownMenuItem>
                                            </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                        </TableRow>
                                    )
                                })
                                ) : (
                                <TableRow>
                                    <TableCell colSpan={8} className="h-24 text-center">
                                    No expenses recorded yet.
                                    </TableCell>
                                </TableRow>
                                )}
                            </TableBody>
                            </Table>
                        </div>
                     )}
                </CardContent>
            </Card>
        </div>
        <TransactionDetailSheet 
            isOpen={isSheetOpen}
            onOpenChange={setIsSheetOpen}
            entry={selectedEntry}
            accounts={accounts}
            displayInfo={selectedEntry ? getEntryDisplayInfo(selectedEntry) : undefined}
        />
        </>
    );
}

export default withAuth(BillsPage);
