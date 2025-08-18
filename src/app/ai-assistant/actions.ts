
'use server';

import { performDataAction } from '@/ai/flows/perform-data-actions';

export async function getAiResponse(query: string): Promise<string> {
  try {
    const { result } = await performDataAction({ query });
    return result;
  } catch (error: any) {
    console.error('Error getting AI response:', error);
    // Check for specific Genkit or tool-related errors if possible
    if (error.message.includes('API key not valid')) {
        return "I'm sorry, there seems to be an issue with the connection to the AI service. Please check the API key.";
    }
    return "I'm sorry, I encountered an error while processing your request. Please try again.";
  }
}

      