
'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon, PlusCircle, ChevronDown, UserPlus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import type { Account, Vendor } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import * as journalService from '@/lib/services/journalService';
import * as vendorService from '@/lib/services/vendorService';
import { db } from '@/lib/firebase/config';
import { runTransaction } from 'firebase/firestore';
import { VendorActions } from '../vendors/vendor-actions';


const expenseSchema = z.object({
  description: z.string().min(1, 'Description is required'),
  amount: z.coerce.number().positive("Amount must be positive"),
  accountId: z.string().min(1, 'Category is required'),
  paymentAccountId: z.string().min(1, 'Payment account is required'),
  date: z.date({ required_error: 'Date is required' }),
});

type ExpenseFormData = z.infer<typeof expenseSchema>;

const incomeSchema = z.object({
    description: z.string().min(1, 'Description is required'),
    amount: z.coerce.number().positive("Amount must be positive"),
    accountId: z.string().min(1, 'Category is required'),
    receivedInAccountId: z.string().min(1, 'Received in account is required'),
    date: z.date({ required_error: 'Date is required' }),
});

type IncomeFormData = z.infer<typeof incomeSchema>;

const billPaymentSchema = z.object({
    vendorId: z.string().min(1, 'Vendor is required'),
    amount: z.coerce.number().positive("Amount must be positive"),
    paymentAccountId: z.string().min(1, 'Payment account is required'),
    date: z.date({ required_error: 'Date is required' }),
    memo: z.string().optional(),
});
type BillPaymentFormData = z.infer<typeof billPaymentSchema>;


interface TransactionActionsProps {
    accounts: Account[];
    onTransactionAdded: () => void;
}

export function TransactionActions({ accounts, onTransactionAdded }: TransactionActionsProps) {
  const [isExpenseOpen, setIsExpenseOpen] = useState(false);
  const [isIncomeOpen, setIsIncomeOpen] = useState(false);
  const [isPayBillOpen, setIsPayBillOpen] = useState(false);
  const [vendors, setVendors] = useState<Vendor[]>([]);

  const { toast } = useToast();
  const { appUser } = useAuth();

  const fetchVendors = async () => {
    if (!appUser?.tenantId) return;
    try {
        const fetchedVendors = await vendorService.getAllVendors(appUser.tenantId);
        setVendors(fetchedVendors);
    } catch (error) {
        console.error("Failed to fetch vendors:", error);
    }
  }

  useEffect(() => {
    if(isPayBillOpen) {
        fetchVendors();
    }
  }, [isPayBillOpen, appUser]);

  const expenseForm = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      description: '',
      amount: 0,
      accountId: '',
      paymentAccountId: '',
      date: new Date(),
    },
  });

  const incomeForm = useForm<IncomeFormData>({
    resolver: zodResolver(incomeSchema),
    defaultValues: {
        description: '',
        amount: 0,
        accountId: '',
        receivedInAccountId: '',
        date: new Date(),
    },
  });
  
  const payBillForm = useForm<BillPaymentFormData>({
    resolver: zodResolver(billPaymentSchema),
    defaultValues: {
        vendorId: '',
        amount: 0,
        paymentAccountId: '',
        date: new Date(),
        memo: ''
    }
  });

  const onExpenseSubmit = async (values: ExpenseFormData) => {
    if (!appUser?.tenantId || !db) return;

    const expenseEntry = {
        description: values.description,
        lines: [
            { accountId: values.accountId, debit: values.amount, credit: 0 },
            { accountId: values.paymentAccountId, debit: 0, credit: values.amount }
        ]
    };
    
    try {
        await runTransaction(db, async (transaction) => {
            await journalService.addJournalEntry(expenseEntry, appUser.tenantId!, db, transaction);
        });
        toast({
            title: 'Expense Added',
            description: `The expense has been successfully recorded.`,
        });
        setIsExpenseOpen(false);
        expenseForm.reset({
            description: '', amount: 0, accountId: '', paymentAccountId: '', date: new Date(),
        });
        onTransactionAdded();
    } catch(error: any) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  const onIncomeSubmit = async (values: IncomeFormData) => {
    if (!appUser?.tenantId || !db) return;

    const incomeEntry = {
        description: values.description,
        lines: [
            { accountId: values.receivedInAccountId, debit: values.amount, credit: 0 },
            { accountId: values.accountId, debit: 0, credit: values.amount }
        ]
    };

    try {
        await runTransaction(db, async (transaction) => {
            await journalService.addJournalEntry(incomeEntry, appUser.tenantId!, db, transaction);
        });
        toast({
            title: 'Income Added',
            description: 'The income has been successfully recorded.',
        });
        setIsIncomeOpen(false);
        incomeForm.reset({
            description: '', amount: 0, accountId: '', receivedInAccountId: '', date: new Date(),
        });
        onTransactionAdded();
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };
  
  const onPayBillSubmit = async (values: BillPaymentFormData) => {
    if (!appUser?.tenantId || !db) return;

    const vendor = vendors.find(v => v.id === values.vendorId);
    if(!vendor) {
        toast({ variant: 'destructive', title: 'Error', description: "Vendor not found." });
        return;
    }
    
    const apAccount = accounts.find(a => a.subtype === 'Accounts Payable');
    if (!apAccount) {
         toast({ variant: 'destructive', title: 'Error', description: "Accounts Payable account not found." });
         return;
    }

    const paymentEntry = {
        description: values.memo || `Payment to ${vendor.name}`,
        lines: [
            { accountId: apAccount.id, debit: values.amount, credit: 0, memo: `Payment for bill from ${vendor.name}` },
            { accountId: values.paymentAccountId, debit: 0, credit: values.amount, memo: `Payment from account` }
        ]
    };

    try {
        await runTransaction(db, async (transaction) => {
            await journalService.addJournalEntry(paymentEntry, appUser.tenantId!, db, transaction);
        });
        toast({
            title: 'Bill Payment Recorded',
            description: `Payment to ${vendor.name} has been successfully recorded.`,
        });
        setIsPayBillOpen(false);
        payBillForm.reset({
            vendorId: '', amount: 0, paymentAccountId: '', date: new Date(), memo: ''
        });
        onTransactionAdded();
    } catch(error: any) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };
  
  const handleAddVendor = async (vendorData: Omit<Vendor, 'id' | 'tenantId' | 'createdAt' | 'updatedAt'>) => {
      if(!appUser?.tenantId) return false;
      try {
          const newVendor = await vendorService.addVendor(vendorData, appUser.tenantId);
          await fetchVendors(); // Refresh vendor list
          payBillForm.setValue('vendorId', newVendor.id, { shouldValidate: true });
          toast({ title: 'Vendor Added', description: `${newVendor.name} has been added.` });
          return true;
      } catch(e) {
          toast({ variant: 'destructive', title: 'Error', description: "Failed to add new vendor." });
          return false;
      }
  }

  const expenseAccounts = accounts.filter(a => a.type === 'expense');
  const incomeAccounts = accounts.filter(a => a.type === 'income');
  const assetAccounts = accounts.filter(a => a.type === 'asset' && (a.subtype.toLowerCase() === 'cash' || a.subtype.toLowerCase() === 'bank'));

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            New Transaction
            <ChevronDown className="ml-2 h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={() => setIsIncomeOpen(true)}>Add Income</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setIsExpenseOpen(true)}>Add Expense</DropdownMenuItem>
           <DropdownMenuItem onSelect={() => setIsPayBillOpen(true)}>Record Bill Payment</DropdownMenuItem>
           <DropdownMenuSeparator />
           <DropdownMenuItem onSelect={() => alert('This would open a file upload dialog.')}>Upload Bill/Receipt</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={isExpenseOpen} onOpenChange={setIsExpenseOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add New Expense</DialogTitle>
          </DialogHeader>
          <Form {...expenseForm}>
            <form onSubmit={expenseForm.handleSubmit(onExpenseSubmit)} className="space-y-4">
               <FormField control={expenseForm.control} name="description" render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl><Input placeholder="e.g., Software subscription" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="grid grid-cols-2 gap-4">
                  <FormField control={expenseForm.control} name="amount" render={({ field }) => (
                      <FormItem>
                      <FormLabel>Amount</FormLabel>
                      <FormControl><Input type="number" placeholder="0.00" {...field} /></FormControl>
                      <FormMessage />
                      </FormItem>
                  )} />
                  <FormField control={expenseForm.control} name="date" render={({ field }) => (
                      <FormItem className="flex flex-col">
                      <FormLabel>Date</FormLabel>
                      <Popover><PopoverTrigger asChild>
                          <FormControl>
                          <Button variant="outline" className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                              {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                          </FormControl>
                      </PopoverTrigger><PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                      </PopoverContent></Popover>
                      <FormMessage />
                      </FormItem>
                  )} />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                    <FormField control={expenseForm.control} name="accountId" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger></FormControl>
                        <SelectContent>
                            {expenseAccounts.map(acc => (
                                <SelectItem key={acc.id} value={acc.id}>{acc.name}</SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )} />
                    <FormField control={expenseForm.control} name="paymentAccountId" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Paid From</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select account" /></SelectTrigger></FormControl>
                        <SelectContent>
                            {assetAccounts.map(acc => (
                                <SelectItem key={acc.id} value={acc.id}>{acc.name}</SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )} />
                </div>
              
              <DialogFooter className="pt-4">
                <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                <Button type="submit">Add Expense</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      <Dialog open={isIncomeOpen} onOpenChange={setIsIncomeOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add New Income</DialogTitle>
          </DialogHeader>
          <Form {...incomeForm}>
            <form onSubmit={incomeForm.handleSubmit(onIncomeSubmit)} className="space-y-4">
               <FormField control={incomeForm.control} name="description" render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl><Input placeholder="e.g., Consulting project" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="grid grid-cols-2 gap-4">
                  <FormField control={incomeForm.control} name="amount" render={({ field }) => (
                      <FormItem>
                      <FormLabel>Amount</FormLabel>
                      <FormControl><Input type="number" placeholder="0.00" {...field} /></FormControl>
                      <FormMessage />
                      </FormItem>
                  )} />
                  <FormField control={incomeForm.control} name="date" render={({ field }) => (
                      <FormItem className="flex flex-col">
                      <FormLabel>Date</FormLabel>
                      <Popover><PopoverTrigger asChild>
                          <FormControl>
                          <Button variant="outline" className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                              {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                          </FormControl>
                      </PopoverTrigger><PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                      </PopoverContent></Popover>
                      <FormMessage />
                      </FormItem>
                  )} />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                    <FormField control={incomeForm.control} name="accountId" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger></FormControl>
                        <SelectContent>
                            {incomeAccounts.map(acc => (
                                <SelectItem key={acc.id} value={acc.id}>{acc.name}</SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )} />
                    <FormField control={incomeForm.control} name="receivedInAccountId" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Received In</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select account" /></SelectTrigger></FormControl>
                        <SelectContent>
                            {assetAccounts.map(acc => (
                                <SelectItem key={acc.id} value={acc.id}>{acc.name}</SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )} />
                </div>
              
              <DialogFooter className="pt-4">
                <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                <Button type="submit">Add Income</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      <Dialog open={isPayBillOpen} onOpenChange={setIsPayBillOpen}>
        <DialogContent className="sm:max-w-lg">
            <DialogHeader>
                <DialogTitle>Record Bill Payment</DialogTitle>
                <DialogDescription>
                    Record a payment made to a vendor for a bill. This will decrease Accounts Payable.
                </DialogDescription>
            </DialogHeader>
             <Form {...payBillForm}>
                <form onSubmit={payBillForm.handleSubmit(onPayBillSubmit)} className="space-y-4">
                    <FormField control={payBillForm.control} name="vendorId" render={({ field }) => (
                        <FormItem><FormLabel>Vendor</FormLabel>
                            <div className="flex gap-2">
                                <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Select a vendor" /></SelectTrigger></FormControl>
                                <SelectContent>
                                    {vendors.map(v => <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>)}
                                </SelectContent>
                                </Select>
                                <VendorActions onAddVendor={handleAddVendor} asDialogTrigger>
                                    <Button type="button" variant="outline" size="icon" className="shrink-0"><UserPlus className="h-4 w-4"/></Button>
                                </VendorActions>
                            </div>
                        <FormMessage /></FormItem>
                    )} />
                    <div className="grid grid-cols-2 gap-4">
                        <FormField control={payBillForm.control} name="amount" render={({ field }) => (
                            <FormItem><FormLabel>Amount Paid</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={payBillForm.control} name="date" render={({ field }) => (
                            <FormItem className="flex flex-col"><FormLabel>Payment Date</FormLabel>
                                <Popover><PopoverTrigger asChild>
                                    <FormControl>
                                        <Button variant="outline" className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                        {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                        </Button>
                                    </FormControl>
                                </PopoverTrigger><PopoverContent className="w-auto p-0" align="start">
                                    <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                                </PopoverContent></Popover>
                            <FormMessage /></FormItem>
                        )} />
                    </div>
                     <FormField control={payBillForm.control} name="paymentAccountId" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Paid From</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Select account" /></SelectTrigger></FormControl>
                            <SelectContent>
                                {assetAccounts.map(acc => (
                                    <SelectItem key={acc.id} value={acc.id}>{acc.name}</SelectItem>
                                ))}
                            </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )} />
                     <FormField control={payBillForm.control} name="memo" render={({ field }) => (
                        <FormItem><FormLabel>Memo (Optional)</FormLabel><FormControl><Input placeholder="e.g., Bill #12345" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <DialogFooter>
                        <DialogClose asChild><Button type="button" variant="ghost">Cancel</Button></DialogClose>
                        <Button type="submit">Record Payment</Button>
                    </DialogFooter>
                </form>
             </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}
