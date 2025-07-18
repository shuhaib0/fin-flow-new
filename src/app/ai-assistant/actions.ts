'use server';

import { answerDataQuestions } from '@/ai/flows/answer-data-questions';
import { performDataAction } from '@/ai/flows/perform-data-actions';

// A simple heuristic to decide which AI flow to use.
// In a real application, a more sophisticated router or a single, more capable agent would be better.
function isAction(query: string): boolean {
  const actionKeywords = ['add', 'create', 'log', 'generate', 'send', 'make'];
  const lowerCaseQuery = query.toLowerCase();
  return actionKeywords.some(keyword => lowerCaseQuery.startsWith(keyword));
}

export async function getAiResponse(query: string): Promise<string> {
  try {
    if (isAction(query)) {
      const { result } = await performDataAction({ query });
      return result;
    } else {
      const { answer } = await answerDataQuestions({ query });
      return answer;
    }
  } catch (error) {
    console.error('Error getting AI response:', error);
    return "I'm sorry, I encountered an error while processing your request.";
  }
}
