
'use client';

import { useMemo } from 'react';
import type { Account, AccountType } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface BalanceSheetReportProps {
  accounts: Account[];
}

const accountTypeOrder: AccountType[] = ['asset', 'liability', 'equity'];

export function BalanceSheetReport({ accounts }: BalanceSheetReportProps) {
  const formatCurrency = (value: number) => `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const groupedAccounts = useMemo(() => {
    return accounts.reduce((acc, account) => {
      if (!account.inactive) {
        (acc[account.type] = acc[account.type] || []).push(account);
      }
      return acc;
    }, {} as Record<AccountType, Account[]>);
  }, [accounts]);
  
  const totals = useMemo(() => {
    return accountTypeOrder.reduce((acc, type) => {
        acc[type] = (groupedAccounts[type] || []).reduce((sum, account) => sum + account.balance, 0);
        return acc;
    }, {} as Record<AccountType, number>);
  }, [groupedAccounts]);

  const accountingEquationCheck = totals.asset - (totals.liability + totals.equity);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Balance Sheet</CardTitle>
        <CardDescription>A snapshot of your company's financial position as of today.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Assets Column */}
        <div>
          <h3 className="text-lg font-semibold mb-2 border-b pb-2">Assets</h3>
          <div className="space-y-1 text-sm">
            {(groupedAccounts.asset || []).map(account => (
              <div key={account.id} className="flex justify-between">
                <span>{account.name}</span>
                <span className="font-mono">{formatCurrency(account.balance)}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between font-bold mt-2 pt-2 border-t">
            <span>Total Assets</span>
            <span className="font-mono">{formatCurrency(totals.asset)}</span>
          </div>
        </div>
        
        {/* Liabilities & Equity Column */}
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-2 border-b pb-2">Liabilities</h3>
             <div className="space-y-1 text-sm">
                {(groupedAccounts.liability || []).map(account => (
                <div key={account.id} className="flex justify-between">
                    <span>{account.name}</span>
                    <span className="font-mono">{formatCurrency(account.balance)}</span>
                </div>
                ))}
            </div>
            <div className="flex justify-between font-bold mt-2 pt-2 border-t">
                <span>Total Liabilities</span>
                <span className="font-mono">{formatCurrency(totals.liability)}</span>
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-2 border-b pb-2">Equity</h3>
            <div className="space-y-1 text-sm">
                {(groupedAccounts.equity || []).map(account => (
                <div key={account.id} className="flex justify-between">
                    <span>{account.name}</span>
                    <span className="font-mono">{formatCurrency(account.balance)}</span>
                </div>
                ))}
            </div>
            <div className="flex justify-between font-bold mt-2 pt-2 border-t">
                <span>Total Equity</span>
                <span className="font-mono">{formatCurrency(totals.equity)}</span>
            </div>
          </div>
          <div className="flex justify-between font-bold text-lg p-3 rounded-md bg-muted">
            <span>Total Liabilities & Equity</span>
            <span className="font-mono">{formatCurrency(totals.liability + totals.equity)}</span>
          </div>
           {Math.abs(accountingEquationCheck) > 0.01 && (
            <p className="text-red-500 text-xs text-center">
              Warning: Assets and Liabilities + Equity are out of balance by {formatCurrency(accountingEquationCheck)}.
            </p>
          )}
        </div>

      </CardContent>
    </Card>
  );
}
