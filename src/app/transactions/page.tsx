import { TransactionList } from "@/components/transactions/transaction-list";
import { TransactionActions } from "@/components/transactions/transaction-actions";

export default function TransactionsPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
        <TransactionActions />
      </div>
      <TransactionList />
    </div>
  );
}
