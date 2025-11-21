'use server';

/**
 * @fileOverview An AI agent that answers travel-related questions.
 *
 * - answerTravelQuery - A function that answers a user's travel-related question.
 * - AnswerTravelQueryInput - The input type for the answerTravelQuery function.
 * - AnswerTravelQueryOutput - The return type for the answerTravelQuery function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnswerTravelQueryInputSchema = z.object({
  query: z.string().describe('The user\u2019s travel-related question.'),
});
export type AnswerTravelQueryInput = z.infer<typeof AnswerTravelQueryInputSchema>;

const AnswerTravelQueryOutputSchema = z.object({
  answer: z.string().describe('The answer to the user\u2019s travel-related question.'),
});
export type AnswerTravelQueryOutput = z.infer<typeof AnswerTravelQueryOutputSchema>;

export async function answerTravelQuery(input: AnswerTravelQueryInput): Promise<AnswerTravelQueryOutput> {
  return answerTravelQueryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'answerTravelQueryPrompt',
  input: {schema: AnswerTravelQueryInputSchema},
  output: {schema: AnswerTravelQueryOutputSchema},
  prompt: `You are an AI assistant that provides clear and concise answers to travel-related questions.

  Question: {{{query}}}
  Answer: `,
});

const answerTravelQueryFlow = ai.defineFlow(
  {
    name: 'answerTravelQueryFlow',
    inputSchema: AnswerTravelQueryInputSchema,
    outputSchema: AnswerTravelQueryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
