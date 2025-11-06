'use server';

/**
 * @fileOverview An image analysis flow for assessing cleanliness levels in a room.
 *
 * - analyzeImage - A function that takes an image of a room and returns a cleanliness assessment.
 * - AnalyzeImageInput - The input type for the analyzeImage function, including the image data URI.
 * - AnalyzeImageOutput - The return type for the analyzeImage function, providing a cleanliness score and feedback.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a room, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeImageInput = z.infer<typeof AnalyzeImageInputSchema>;

const AnalyzeImageOutputSchema = z.object({
  cleanlinessScore: z
    .number()
    .describe('A score indicating the overall cleanliness of the room (0-100).'),
  assessment: z
    .string()
    .describe('A detailed assessment of the room cleanliness based on the image, formatted as a bulleted list (using markdown).'),
});
export type AnalyzeImageOutput = z.infer<typeof AnalyzeImageOutputSchema>;

export async function analyzeImage(input: AnalyzeImageInput): Promise<AnalyzeImageOutput> {
  return analyzeImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeImagePrompt',
  input: {schema: AnalyzeImageInputSchema},
  output: {schema: AnalyzeImageOutputSchema},
  prompt: `You are an AI assistant specializing in cleanliness assessment.

Analyze the provided image of a room and provide a cleanliness score from 0 to 100 and a detailed assessment based on factors like dust, clutter, and overall tidiness.

  **Important**: Format the assessment as a bulleted list using markdown (e.g., "- Item 1\\n- Item 2").

  Image: {{media url=photoDataUri}}
  Score: 
  Assessment:`,
});

const analyzeImageFlow = ai.defineFlow(
  {
    name: 'analyzeImageFlow',
    inputSchema: AnalyzeImageInputSchema,
    outputSchema: AnalyzeImageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
