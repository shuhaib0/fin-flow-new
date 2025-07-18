'use server';

/**
 * @fileOverview This file defines a Genkit flow for performing data-related actions based on natural language input.
 *
 * The flow uses function calling to allow the AI agent to interact with tools like adding transactions or creating invoices.
 *
 * - performDataAction - A function that handles the data action process.
 * - PerformDataActionInput - The input type for the performDataAction function.
 * - PerformDataActionOutput - The return type for the performDataAction function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PerformDataActionInputSchema = z.object({
  query: z.string().describe('The natural language query describing the data action to perform.'),
});
export type PerformDataActionInput = z.infer<typeof PerformDataActionInputSchema>;

const PerformDataActionOutputSchema = z.object({
  result: z.string().describe('The result of the data action.'),
});
export type PerformDataActionOutput = z.infer<typeof PerformDataActionOutputSchema>;

async function performDataAction(input: PerformDataActionInput): Promise<PerformDataActionOutput> {
  return performDataActionFlow(input);
}

// Define tool schemas and functions
const AddTransactionInputSchema = z.object({
  type: z.string().describe('The type of transaction (e.g., expense, income).'),
  amount: z.number().describe('The amount of the transaction.'),
  category: z.string().describe('The category of the transaction (e.g., travel, consulting).'),
  vendor: z.string().describe('The vendor or source of the transaction.'),
});

const addTransaction = ai.defineTool(
  {
    name: 'addTransaction',
    description: 'Adds a transaction to the system.',
    inputSchema: AddTransactionInputSchema,
    outputSchema: z.string(),
  },
  async input => {
    // Placeholder implementation for adding a transaction.
    // In a real application, this would interact with a database or other data store.
    console.log('Adding transaction:', input);
    return `Successfully added transaction: ${JSON.stringify(input)}`;
  }
);

const CreateInvoiceInputSchema = z.object({
  clientName: z.string().describe('The name of the client for the invoice.'),
  items: z
    .array(z.object({description: z.string(), quantity: z.number(), unitPrice: z.number()}))
    .describe('The line items for the invoice.'),
  dueDate: z.string().describe('The due date for the invoice (YYYY-MM-DD).'),
});

const createInvoice = ai.defineTool(
  {
    name: 'createInvoice',
    description: 'Creates an invoice for a client.',
    inputSchema: CreateInvoiceInputSchema,
    outputSchema: z.string(),
  },
  async input => {
    // Placeholder implementation for creating an invoice.
    // In a real application, this would interact with a database or other data store.
    console.log('Creating invoice:', input);
    return `Successfully created invoice for ${input.clientName} with due date ${input.dueDate}`;
  }
);

const GetFinancialSummaryInputSchema = z.object({
  timeframe: z.string().optional().describe('The timeframe for the summary (e.g., monthly, yearly).'),
});

const getFinancialSummary = ai.defineTool(
  {
    name: 'getFinancialSummary',
    description: 'Retrieves a financial summary.',
    inputSchema: GetFinancialSummaryInputSchema,
    outputSchema: z.string(),
  },
  async input => {
    // Placeholder implementation for getting a financial summary.
    // In a real application, this would interact with a database or other data store.
    console.log('Getting financial summary:', input);
    return `Retrieved financial summary for ${input.timeframe || 'current period'}`;
  }
);

const prompt = ai.definePrompt({
  name: 'performDataActionPrompt',
  prompt: `You are a finance AI assistant. Your job is to follow the user's instructions to perform actions related to financial data.

  You can use the following tools:
  - addTransaction: Adds a transaction to the system.
  - createInvoice: Creates an invoice for a client.
  - getFinancialSummary: Retrieves a financial summary.

  If the user asks a question or gives a command that requires using one of the tools, use the appropriate tool.
  If the user asks a question that is not about internal company data, reject the request.

  User query: {{{query}}}`,
  input: {schema: PerformDataActionInputSchema},
  output: {schema: PerformDataActionOutputSchema},
  tools: [addTransaction, createInvoice, getFinancialSummary],
});

const performDataActionFlow = ai.defineFlow(
  {
    name: 'performDataActionFlow',
    inputSchema: PerformDataActionInputSchema,
    outputSchema: PerformDataActionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

export {
  performDataAction,
  PerformDataActionInputSchema as PerformDataActionInput,
  PerformDataActionOutputSchema as PerformDataActionOutput,
};
