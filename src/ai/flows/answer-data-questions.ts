'use server';

/**
 * @fileOverview This file is now deprecated. The functionality has been merged into perform-data-actions.ts.
 *
 * - answerDataQuestions - A function that answers question about company data.
 * - AnswerDataQuestionsInput - The input type for the answerDataQuestions function.
 * - AnswerDataQuestionsOutput - The return type for the answerDataQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnswerDataQuestionsInputSchema = z.object({
  query: z.string().describe('The question about company data.'),
});
export type AnswerDataQuestionsInput = z.infer<typeof AnswerDataQuestionsInputSchema>;

const AnswerDataQuestionsOutputSchema = z.object({
  answer: z.string().describe('The answer to the question.'),
});
export type AnswerDataQuestionsOutput = z.infer<typeof AnswerDataQuestionsOutputSchema>;

export async function answerDataQuestions(input: AnswerDataQuestionsInput): Promise<AnswerDataQuestionsOutput> {
  return answerDataQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'answerDataQuestionsPrompt',
  input: {schema: AnswerDataQuestionsInputSchema},
  output: {schema: AnswerDataQuestionsOutputSchema},
  prompt: `You are a financial expert at Ailutions.

You are answering questions about company financial data.

Answer the following question: {{{query}}}`,
});

const answerDataQuestionsFlow = ai.defineFlow(
  {
    name: 'answerDataQuestionsFlow',
    inputSchema: AnswerDataQuestionsInputSchema,
    outputSchema: AnswerDataQuestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
