'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting improvement recommendations based on the AI analysis of an image and a cleanliness checklist.
 *
 * - suggestImprovementRecommendations - A function that takes an image analysis and checklist data, and returns specific recommendations for improving cleanliness.
 * - SuggestImprovementRecommendationsInput - The input type for the suggestImprovementRecommendations function.
 * - SuggestImprovementRecommendationsOutput - The return type for the suggestImprovementRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestImprovementRecommendationsInputSchema = z.object({
  imageAnalysis: z
    .string()
    .describe('The AI analysis of the uploaded image, including cleanliness assessment parameters.'),
  checklistData: z.record(z.boolean()).describe('The checklist data indicating which items are completed.'),
});
export type SuggestImprovementRecommendationsInput = z.infer<
  typeof SuggestImprovementRecommendationsInputSchema
>;

const SuggestImprovementRecommendationsOutputSchema = z.object({
  recommendations: z
    .array(z.string())
    .describe('A list of specific recommendations for improving the cleanliness of the room.'),
});
export type SuggestImprovementRecommendationsOutput = z.infer<
  typeof SuggestImprovementRecommendationsOutputSchema
>;

export async function suggestImprovementRecommendations(
  input: SuggestImprovementRecommendationsInput
): Promise<SuggestImprovementRecommendationsOutput> {
  return suggestImprovementRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestImprovementRecommendationsPrompt',
  input: {schema: SuggestImprovementRecommendationsInputSchema},
  output: {schema: SuggestImprovementRecommendationsOutputSchema},
  prompt: `You are an AI assistant designed to provide specific recommendations for improving the cleanliness of a room based on an image analysis and a checklist.

  Image Analysis: {{{imageAnalysis}}}
  Checklist Data: {{#each checklistData}}{{{@key}}}: {{{this}}} {{/each}}

  Based on the image analysis and checklist data, provide a list of specific and actionable recommendations to improve the cleanliness of the room. Focus on areas where the checklist items are not completed and where the image analysis indicates cleanliness issues.

  Recommendations:`, // Handlebars syntax here
});

const suggestImprovementRecommendationsFlow = ai.defineFlow(
  {
    name: 'suggestImprovementRecommendationsFlow',
    inputSchema: SuggestImprovementRecommendationsInputSchema,
    outputSchema: SuggestImprovementRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
