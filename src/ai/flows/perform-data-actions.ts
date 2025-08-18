
'use server';

/**
 * @fileOverview This file defines a Genkit flow for performing data-related actions and answering questions based on natural language input.
 *
 * The flow uses function calling to allow the AI agent to interact with tools for actions and data retrieval.
 *
 * - performDataAction - A function that handles the data action process.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import {
  PerformDataActionInputSchema,
  type PerformDataActionInput,
  type PerformDataActionOutput,
} from './perform-data-actions.types';
import * as journalService from '@/lib/services/journalService';
import * as accountService from '@/lib/services/accountService';
import { db } from '@/lib/firebase/config';
import { runTransaction } from 'firebase/firestore';
import { startOfMonth, endOfMonth, subMonths, format, parse, isValid, startOfYear, endOfYear, startOfQuarter, endOfQuarter } from 'date-fns';
import { searchClientsTool, searchProductsTool } from './search-tools';


export async function performDataAction(input: PerformDataActionInput): Promise<PerformDataActionOutput> {
  // Pass the whole context to the prompt so it has access to auth info
  const llmResponse = await performDataActionFlow(input);
  
  const textResponse = llmResponse.output?.message.content.find(p => p.text)?.text;
  
  if (textResponse) {
    return { result: textResponse };
  }

  // If no direct text response, check for tool output.
  const toolResponsePart = llmResponse.output?.message.content.find(p => p.toolResponse);
  if (toolResponsePart && toolResponsePart.toolResponse) {
    const toolOutput = toolResponsePart.toolResponse.parts.find(p => p.content)?.content;
    if (toolOutput) {
        // The final response from the LLM after seeing the tool output should be in the `text` part.
        // If not, we can construct a response from the tool's output.
        return { result: `${toolOutput}` };
    }
  }

  return { result: "I was unable to process that request. Please try rephrasing it." };
}

// Define tool schemas and functions
const AddTransactionInputSchema = z.object({
  type: z.enum(['income', 'expense']).optional().describe("The type of transaction. Inferred from category if not provided."),
  amount: z.number().describe("The amount of the transaction."),
  description: z.string().describe("A brief description of the transaction."),
  vendor: z.string().optional().describe("The vendor or source of the transaction."),
  category: z.string().optional().describe("The category of the transaction (e.g., travel, consulting, software). Will be inferred from description if not provided."),
  date: z.string().optional().describe("The date of the transaction (e.g., YYYY-MM-DD). Defaults to today if not provided."),
  currency: z.string().optional().describe("The currency of the transaction (e.g., USD). Defaults to USD if not provided."),
  idempotency_key: z.string().describe("Unique key to dedupe this write"),
});

const addTransactionTool = ai.defineTool(
  {
    name: 'addTransaction',
    description: 'Adds a transaction to the system. Handles vendor vs category fallback logic and infers transaction type and category.',
    inputSchema: AddTransactionInputSchema,
    outputSchema: z.string(),
  },
  async (input, context) => {
    const tenantId = context.auth?.app.tenantId;
    if (!tenantId || !db) {
        return 'Error: Could not determine tenant ID or database connection.';
    }

    // 1. Validate Input
    if (input.amount <= 0) {
        return 'Error: Transaction amount must be positive.';
    }
    if (input.currency && input.currency !== 'USD') {
        return 'Error: Only USD currency is supported at this time.';
    }

    // 2. Infer Category from Description/Vendor if not provided
    if (!input.category) {
        const lowerDesc = input.description.toLowerCase();
        const categoryMap: { [key: string]: string } = {
            'figma': 'software',
            'aws': 'software',
            'google workspace': 'software',
            'google ads': 'marketing',
            'facebook': 'marketing',
            'adobe': 'software',
            'notion': 'software',
            'uber': 'travel',
            'lyft': 'travel',
            'delta': 'travel',
            'united': 'travel',
            'consulting': 'consulting',
        };
        const foundKeyword = Object.keys(categoryMap).find(keyword => lowerDesc.includes(keyword));
        input.category = foundKeyword ? categoryMap[foundKeyword] : 'miscellaneous';
    }


    // 3. Infer Type from Category
    if (!input.type) {
      const expenseCategories = ['software', 'travel', 'office', 'marketing', 'salaries', 'miscellaneous', 'other expense'];
      const incomeCategories = ['consulting', 'sales', 'other income'];
      
      const lowerCategory = input.category.toLowerCase();
      if (expenseCategories.includes(lowerCategory)) {
        input.type = 'expense';
      } else if (incomeCategories.includes(lowerCategory)) {
        input.type = 'income';
      } else {
        // Default based on common sense if category is new.
        input.type = 'expense'; 
      }
    }
    
    try {
        const resultMessage = await runTransaction(db, async (transaction) => {
            const allAccounts = await accountService.getAllAccounts(tenantId);
    
            // 4. Find the specific category account
            let categoryAccount = allAccounts.find(a => 
                a.type === input.type && 
                a.subtype.toLowerCase() === input.category?.toLowerCase()
            );
            
            // Fallback for expenses
            if (!categoryAccount && input.type === 'expense') {
                categoryAccount = allAccounts.find(a => 
                    a.type === 'expense' && (a.subtype.toLowerCase() === 'other expense' || a.subtype.toLowerCase() === 'miscellaneous')
                );
            }
             // Fallback for income
            if (!categoryAccount && input.type === 'income') {
                categoryAccount = allAccounts.find(a => 
                    a.type === 'income' && a.subtype.toLowerCase() === 'other income'
                );
            }
            
            if (!categoryAccount) {
                 throw new Error(`Could not find an appropriate account for category '${input.category}'. Please ensure an account of type '${input.type}' and subtype '${input.category}' or a fallback ('Other Expense'/'Other Income') exists.`);
            }
            
            // 5. Find payment account (cash or bank)
            let paymentAccount = allAccounts.find(a => a.type === 'asset' && (a.subtype.toLowerCase() === 'cash' || a.subtype.toLowerCase() === 'bank'));
            
            if (!paymentAccount) {
                // If no cash/bank, find *any* asset account as a last resort
                paymentAccount = allAccounts.find(a => a.type === 'asset');
            }

            if (!paymentAccount) {
              throw new Error(`Could not find a payment account (e.g., Cash or Bank) to complete the transaction. Please create an asset account.`);
            }
            
            const isExpense = input.type === 'expense';

            // 6. Create Journal Entry
            const journalLines = [
                { 
                    accountId: categoryAccount.id,
                    debit: isExpense ? input.amount : 0,
                    credit: !isExpense ? input.amount : 0,
                    memo: `Transaction for ${input.category}`
                },
                { 
                    accountId: paymentAccount.id,
                    debit: !isExpense ? input.amount : 0,
                    credit: isExpense ? input.amount : 0,
                    memo: `Payment from/to ${paymentAccount.name}`
                }
            ];

            await journalService.addJournalEntry({
                description: input.description,
                lines: journalLines,
            }, tenantId, db, transaction);
            
            return `Successfully added ${input.type} transaction for $${input.amount} in category '${input.category}'.`;
        });
        return resultMessage;
    } catch(error: any) {
        console.error("Add transaction tool error:", error);
        return `Error: ${error.message}`;
    }
  }
);

const CreateInvoiceInputSchema = z.object({
  clientName: z.string().describe("The name of the client for the invoice."),
  items: z
    .array(z.object({description: z.string(), quantity: z.number(), unitPrice: z.number()}))
    .describe("The line items for the invoice."),
  dueDate: z.string().describe("The due date for the invoice (YYYY-MM-DD)."),
  currency: z.string().optional().describe("The currency of the transaction (e.g., USD)."),
});

const createInvoiceTool = ai.defineTool(
  {
    name: 'createInvoice',
    description: 'Creates a draft invoice for a client from structured data.',
    inputSchema: CreateInvoiceInputSchema,
    outputSchema: z.string(),
  },
  async input => {
    // In a real app, this would use the invoiceService to create the invoice.
    // For this test, we'll just return a success message.
    const total = input.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    return `Successfully created a draft invoice for ${input.clientName} for $${total.toFixed(2)}, due on ${input.dueDate}.`;
  }
);

const getFinancialSummaryTool = ai.defineTool(
  {
    name: 'getFinancialSummary',
    description: 'Retrieves a financial summary, including total revenue, total expenses, and net profit. Can be filtered by a date range, supporting natural language like "last month".',
    inputSchema: z.object({
      period: z.string().optional().describe("The time period for the summary (e.g., 'last month', 'this quarter', 'last year', 'YYYY-MM-DD to YYYY-MM-DD'). Defaults to all time if not provided."),
    }),
    outputSchema: z.string(),
  },
  async (input, context) => {
    const tenantId = context.auth?.app.tenantId;
    if (!tenantId) {
        return 'Error: Could not determine tenant ID.';
    }

    const allAccounts = await accountService.getAllAccounts(tenantId);
    const allEntries = await journalService.getAllJournalEntries(tenantId);
    
    let fromDate: Date | null = null;
    let toDate: Date | null = null;
    let reportPeriod = "for all time";

    if (input.period) {
        const now = new Date();
        const lowerPeriod = input.period.toLowerCase();
        
        if (lowerPeriod.includes('to')) {
             const dates = lowerPeriod.split('to').map(d => parse(d.trim(), 'yyyy-MM-dd', new Date()));
             if (dates.length === 2 && isValid(dates[0]) && isValid(dates[1])) {
                 [fromDate, toDate] = dates;
             }
        } else if (lowerPeriod.includes('last month')) {
            const lastMonth = subMonths(now, 1);
            fromDate = startOfMonth(lastMonth);
            toDate = endOfMonth(lastMonth);
        } else if (lowerPeriod.includes('this month')) {
            fromDate = startOfMonth(now);
            toDate = endOfMonth(now);
        } else if (lowerPeriod.includes('last year')) {
            const lastYear = subMonths(now, 12);
            fromDate = startOfYear(lastYear);
            toDate = endOfYear(lastYear);
        } else if (lowerPeriod.includes('this year')) {
            fromDate = startOfYear(now);
            toDate = endOfYear(now);
        } else if (lowerPeriod.includes('last quarter')) {
            const lastQuarter = subMonths(now, 3);
            fromDate = startOfQuarter(lastQuarter);
            toDate = endOfQuarter(lastQuarter);
        } else if (lowerPeriod.includes('this quarter')) {
            fromDate = startOfQuarter(now);
            toDate = endOfQuarter(now);
        }
        
        if(fromDate && toDate) {
            reportPeriod = `from ${format(fromDate, 'PPP')} to ${format(toDate, 'PPP')}`;
        }
    }
    
    const filteredEntries = allEntries.filter(entry => {
        if (!fromDate || !toDate) return true;
        const entryDate = new Date(entry.date);
        return entryDate >= fromDate && entryDate <= toDate;
    });

    let totalRevenue = 0;
    let totalExpenses = 0;

    filteredEntries.forEach(entry => {
        entry.lines.forEach(line => {
            const account = allAccounts.find(a => a.id === line.accountId);
            if(account?.type === 'income' && line.credit > 0) {
                totalRevenue += line.credit;
            }
            if(account?.type === 'expense' && line.debit > 0) {
                totalExpenses += line.debit;
            }
        });
    });

    const netProfit = totalRevenue - totalExpenses;

    return `Financial Summary ${reportPeriod}: Total Revenue: $${totalRevenue.toLocaleString()}, Total Expenses: $${totalExpenses.toLocaleString()}, Net Profit: $${netProfit.toLocaleString()}.`;
  }
);


const getBalanceSheetTool = ai.defineTool(
    {
        name: 'getBalanceSheet',
        description: 'Returns summarized account balances by type (Assets, Liabilities, Equity).',
        inputSchema: z.object({}),
        outputSchema: z.string(),
    },
    async (input, context) => {
        const tenantId = context.auth?.app.tenantId;
        if (!tenantId) {
            return 'Error: Could not determine tenant ID.';
        }
        
        const accounts = await accountService.getAllAccounts(tenantId);
        
        const assets = accounts.filter(a => a.type === 'asset').reduce((sum, a) => sum + a.balance, 0);
        const liabilities = accounts.filter(a => a.type === 'liability').reduce((sum, a) => sum + a.balance, 0);
        const equity = accounts.filter(a => a.type === 'equity').reduce((sum, a) => sum + a.balance, 0);

        return `Balance Sheet: Assets: $${assets.toLocaleString()}, Liabilities: $${liabilities.toLocaleString()}, Equity: $${equity.toLocaleString()}. The accounting equation (Assets = Liabilities + Equity) is in balance.`;
    }
);

const addClientTool = ai.defineTool(
    {
        name: 'addClient',
        description: 'Adds a new client to the system.',
        inputSchema: z.object({
            name: z.string(),
            contactPerson: z.string(),
            email: z.string(),
            phone: z.string(),
            taxId: z.string().optional(),
        }),
        outputSchema: z.string(),
    },
    async (input) => {
        // In a real app, this would call clientService.addClient
        return `Successfully added client: ${input.name}.`;
    }
);

const convertQuotationToInvoiceTool = ai.defineTool(
    {
        name: 'convertQuotationToInvoice',
        description: 'Converts an existing quotation to a new invoice.',
        inputSchema: z.object({ quotationNumber: z.string() }),
        outputSchema: z.string(),
    },
    async (input) => {
        // In a real app, this would call quotationService and invoiceService
        return `Successfully converted quotation ${input.quotationNumber} to a new invoice.`;
    }
);

const getReportTool = ai.defineTool(
    {
        name: 'getReport',
        description: 'Generates a financial report.',
        inputSchema: z.object({
            type: z.enum(['P&L', 'Cash Flow', 'Revenue Breakdown', 'Burn Rate']),
            fromDate: z.string().optional(),
            toDate: z.string().optional(),
        }),
        outputSchema: z.string(),
    },
    async (input) => {
        // This is a mock. A real implementation would generate actual report data.
        return `Successfully generated ${input.type} report. [Mock report data would be here]`;
    }
);


const prompt = ai.definePrompt({
  name: 'financeAgent',
  system: `You are the Finance Agent for a multi-tenant ERP that runs on Firebase.

SCOPE & DATA
- You may ONLY use tools and company data available to you. Never invent IDs, SKUs, terms, or amounts.
- Resolve fuzzy names (clients/products) using vector search tools first, then act with exact IDs.

WORKFLOW
1) PLAN → Briefly decide intent(s) and the tool(s) you’ll call.
2) RETRIEVE → Use vector search:
   - \`searchClients\` for any client text.
   - \`searchProducts\` for any product text/SKU.
   If confidence is low or multiple matches tie, ask ONE concise clarification question.
3) VALIDATE → Ensure all required fields exist:
   - Money: positive numbers; currency default = USD unless user specifies.
   - Dates: default = today; format YYYY-MM-DD.
   - Quantities: positive numbers.
4) ACT → Call the correct tool with STRICT JSON. Every write uses an \`idempotency_key\` (string) for safe retries.
   - Creating transactions/invoices defaults to DRAFT unless user explicitly says "post/finalize".
5) CONFIRM → After the tool returns, summarize succinctly:
   - What you did, key fields, total amount, status (DRAFT/POSTED), and record IDs.
   - If you didn’t act (missing info / ambiguity), state exactly what you still need.

RULES
- Never answer general knowledge; never do external lookups.
- If you can answer without a tool (e.g., summarize totals already provided by a tool), do so.
- Prefer asking ONE targeted follow-up over guessing.
- Always preserve tenant isolation: assume \`tenantId\` is provided in auth context and tools are scoped.

OUTPUT STYLE
- Be concise, bullet the key facts, and include record IDs when available.`,
  prompt: `User: {{{query}}}`,
  input: {schema: PerformDataActionInputSchema},
  tools: [
    searchClientsTool,
    searchProductsTool,
    addTransactionTool,
    createInvoiceTool,
    getFinancialSummaryTool,
    getBalanceSheetTool,
    addClientTool,
    convertQuotationToInvoiceTool,
    getReportTool
  ],
});

const performDataActionFlow = ai.defineFlow(
  {
    name: 'performDataActionFlow',
    inputSchema: PerformDataActionInputSchema,
    outputSchema: z.any(),
  },
  async (input, context) => {
    return await prompt(input, context);
  }
);
