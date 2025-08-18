
'use client';

import * as React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Paperclip, FileText, StickyNote, Edit } from 'lucide-react';
import { format } from 'date-fns';
import type { JournalEntry, Account, AccountType } from '@/lib/types';
import { cn } from '@/lib/utils';

interface TransactionDetailSheetProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    entry: JournalEntry | null;
    accounts: Account[];
    displayInfo?: {
        amount: number;
        type: 'income' | 'expense' | 'transfer';
        category: string;
        categoryType: AccountType | null;
    };
}

const typeColors: Record<AccountType, string> = {
    asset: 'bg-blue-100 text-blue-800 border-transparent',
    liability: 'bg-orange-100 text-orange-800 border-transparent',
    equity: 'bg-purple-100 text-purple-800 border-transparent',
    income: 'bg-green-100 text-green-800 border-transparent',
    expense: 'bg-red-100 text-red-800 border-transparent',
}

export function TransactionDetailSheet({ isOpen, onOpenChange, entry, accounts, displayInfo }: TransactionDetailSheetProps) {
    if (!entry || !displayInfo) return null;

    const accountMap = new Map(accounts.map(acc => [acc.id, acc]));

    return (
        <Sheet open={isOpen} onOpenChange={onOpenChange}>
            <SheetContent className="sm:max-w-xl w-full flex flex-col p-0">
                <SheetHeader className="p-6 pb-2">
                    <div className="flex justify-between items-start">
                        <div>
                            <SheetTitle className="text-2xl">{entry.description}</SheetTitle>
                            <SheetDescription className={cn("text-xl font-semibold", 
                                displayInfo.type === 'income' ? 'text-green-600' : 'text-red-600'
                            )}>
                                ${displayInfo.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </SheetDescription>
                        </div>
                        <Button size="icon" variant="outline"><Edit className="h-4 w-4"/></Button>
                    </div>
                </SheetHeader>
                
                <ScrollArea className="flex-1">
                    <div className="p-6 space-y-6">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-muted-foreground">Date</p>
                                <p className="font-medium">{format(new Date(entry.date), 'PPP')}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">Category</p>
                                {displayInfo.categoryType && (
                                    <Badge variant="outline" className={cn("capitalize border-0 font-normal text-sm", typeColors[displayInfo.categoryType])}>
                                        {displayInfo.category}
                                    </Badge>
                                )}
                            </div>
                             <div>
                                <p className="text-muted-foreground">Status</p>
                                <div className="font-medium flex items-center gap-2">
                                    <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">Posted</Badge>
                                </div>
                            </div>
                             <div>
                                <p className="text-muted-foreground">Reference</p>
                                <p className="font-medium">{entry.referenceType?.charAt(0).toUpperCase()}{entry.referenceType?.slice(1)}</p>
                            </div>
                        </div>

                        <Separator />

                        <div>
                            <h3 className="font-semibold mb-2 flex items-center gap-2">
                                <FileText className="h-4 w-4 text-muted-foreground"/> Journal Entry
                            </h3>
                            <div className="rounded-md border">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Account</TableHead>
                                            <TableHead className="text-right">Debit</TableHead>
                                            <TableHead className="text-right">Credit</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {entry.lines.map((line, index) => {
                                            const account = accountMap.get(line.accountId);
                                            return (
                                                <TableRow key={index}>
                                                    <TableCell className="font-medium">{account?.name || line.accountId}</TableCell>
                                                    <TableCell className="text-right font-mono">{line.debit > 0 ? `$${line.debit.toFixed(2)}` : '-'}</TableCell>
                                                    <TableCell className="text-right font-mono">{line.credit > 0 ? `$${line.credit.toFixed(2)}` : '-'}</TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>

                        <Separator />

                        <div>
                            <h3 className="font-semibold mb-2 flex items-center gap-2">
                               <Paperclip className="h-4 w-4 text-muted-foreground"/> Attachments
                            </h3>
                            <div className="border-2 border-dashed rounded-lg p-6 text-center text-muted-foreground">
                                <p>No attachments yet.</p>
                                <Button variant="link" className="text-sm h-auto p-0 mt-1">Add a file</Button>
                            </div>
                        </div>
                        
                         <div>
                            <h3 className="font-semibold mb-2 flex items-center gap-2">
                               <StickyNote className="h-4 w-4 text-muted-foreground"/> Notes
                            </h3>
                             <div className="text-sm text-muted-foreground p-4 bg-muted rounded-lg min-h-[80px]">
                                No notes for this transaction.
                             </div>
                        </div>
                    </div>
                </ScrollArea>
            </SheetContent>
        </Sheet>
    );
}
