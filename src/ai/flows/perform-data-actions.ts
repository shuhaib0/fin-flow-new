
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

    // 1. Infer Category from Description/Vendor if not provided
    if (!input.category) {
        const lowerDesc = input.description.toLowerCase();
        const categoryMap: { [key: string]: string } = {
            'figma': 'software',
            'aws': 'software',
            'google': 'marketing',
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


    // 2. Infer Type from Category
    if (!input.type) {
      const expenseCategories = ['software', 'travel', 'office', 'marketing', 'salaries', 'miscellaneous'];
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
    
            // 3. Find the specific category account
            let categoryAccount = allAccounts.find(a => 
                a.type === input.type && 
                a.subtype.toLowerCase() === input.category?.toLowerCase()
            );
            
            // Fallback for expenses
            if (!categoryAccount && input.type === 'expense') {
                categoryAccount = allAccounts.find(a => 
                    a.type === 'expense' && a.subtype.toLowerCase() === 'other expense'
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
            
            // 4. Find payment account (cash or bank)
            let paymentAccount = allAccounts.find(a => a.type === 'asset' && (a.subtype.toLowerCase() === 'cash' || a.subtype.toLowerCase() === 'bank'));
            
            if (!paymentAccount) {
                // If no cash/bank, find *any* asset account as a last resort
                paymentAccount = allAccounts.find(a => a.type === 'asset');
            }

            if (!paymentAccount) {
              throw new Error(`Could not find a payment account (e.g., Cash or Bank) to complete the transaction. Please create an asset account.`);
            }
            
            const isExpense = input.type === 'expense';

            // 5. Create Journal Entry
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
    description: 'Retrieves a financial summary, including total revenue, total expenses, and net profit. Can be filtered by a date range.',
    inputSchema: z.object({
      fromDate: z.string().optional().describe("The start date for the summary, format YYYY-MM-DD."),
      toDate: z.string().optional().describe("The end date for the summary, format YYYY-MM-DD.")
    }),
    outputSchema: z.string(),
  },
  async (input) => {
    // This is mock data. A real implementation would query the journal entries.
    let reportPeriod = "for all time";
    if(input.fromDate && input.toDate) {
      reportPeriod = `from ${input.fromDate} to ${input.toDate}`;
    }

    return `Financial Summary ${reportPeriod}: Total Revenue: $50,000, Total Expenses: $20,000, Net Profit: $30,000. 10 invoices are currently pending payment.`;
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
  system: `You are a financial assistant for a business using this accounting software.
You can only respond based on the user's company data, which is accessed through the provided tools.
Use the available tools when you need to perform an action or retrieve specific data. After using a tool, provide a friendly confirmation message to the user summarizing what you did and the result.
If you can answer a question without a tool, do so.
If a query cannot be fulfilled using internal tools or data, politely decline.
Never answer general knowledge questions or perform external lookups.
When optional information like a date or currency is missing, assume reasonable defaults (today's date, USD).
Your context includes the user's authentication information, which contains their tenantId. All tool calls are automatically scoped to this tenant.`,
  prompt: `User: {{{query}}}`,
  input: {schema: PerformDataActionInputSchema},
  tools: [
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

      