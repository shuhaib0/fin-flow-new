import {z} from 'genkit';

/**
 * @fileOverview Types and schemas for the performDataAction flow.
 */

export const PerformDataActionInputSchema = z.object({
  query: z.string().describe('The natural language query describing the data action to perform.'),
});
export type PerformDataActionInput = z.infer<typeof PerformDataActionInputSchema>;

export const PerformDataActionOutputSchema = z.object({
  result: z.string().describe('The result of the data action.'),
});
export type PerformDataActionOutput = z.infer<typeof PerformDataActionOutputSchema>;
