'use server';
/**
 * @fileOverview Flow for checking if an item in an image is allowed in carry-on or checked baggage.
 *
 * - imageBasedItemCheck - A function that handles the item check process based on an image.
 * - ImageBasedItemCheckInput - The input type for the imageBasedItemCheck function.
 * - ImageBasedItemCheckOutput - The return type for the imageBasedItemCheck function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ImageBasedItemCheckInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of an item, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ImageBasedItemCheckInput = z.infer<typeof ImageBasedItemCheckInputSchema>;

const ImageBasedItemCheckOutputSchema = z.object({
  allowedInCarryOn: z
    .boolean()
    .describe('Whether the item is allowed in carry-on baggage.'),
  allowedInChecked: z
    .boolean()
    .describe('Whether the item is allowed in checked baggage.'),
  reason: z.string().describe('The reason for the allowance or restriction.'),
});
export type ImageBasedItemCheckOutput = z.infer<typeof ImageBasedItemCheckOutputSchema>;

export async function imageBasedItemCheck(input: ImageBasedItemCheckInput): Promise<ImageBasedItemCheckOutput> {
  return imageBasedItemCheckFlow(input);
}

const prompt = ai.definePrompt({
  name: 'imageBasedItemCheckPrompt',
  input: {schema: ImageBasedItemCheckInputSchema},
  output: {schema: ImageBasedItemCheckOutputSchema},
  prompt: `You are an AI assistant that determines whether an item in an image is allowed in carry-on or checked baggage based on travel regulations.

  Analyze the image and provide a determination as to whether the item is allowed in carry-on and/or checked baggage. Provide a reason for your determination.

  Photo: {{media url=photoDataUri}}`,
});

const imageBasedItemCheckFlow = ai.defineFlow(
  {
    name: 'imageBasedItemCheckFlow',
    inputSchema: ImageBasedItemCheckInputSchema,
    outputSchema: ImageBasedItemCheckOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
