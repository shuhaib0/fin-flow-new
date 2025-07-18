'use server';

import { performDataAction } from '@/ai/flows/perform-data-actions';

export async function getAiResponse(query: string): Promise<string> {
  try {
    const { result } = await performDataAction({ query });
    return result;
  } catch (error) {
    console.error('Error getting AI response:', error);
    return "I'm sorry, I encountered an error while processing your request.";
  }
}
