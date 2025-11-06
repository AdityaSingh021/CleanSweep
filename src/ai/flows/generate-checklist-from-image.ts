'use server';
/**
 * @fileOverview Generates a checklist based on the analysis of an uploaded image.
 *
 * - generateChecklistFromImage - A function that handles the checklist generation process.
 * - GenerateChecklistFromImageInput - The input type for the generateChecklistFromImage function.
 * - GenerateChecklistFromImageOutput - The return type for the generateChecklistFromImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateChecklistFromImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a room or bathroom, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  customChecklist: z
    .string()
    .describe('A user-provided list of items to check for, separated by newlines.'),
});
export type GenerateChecklistFromImageInput = z.infer<typeof GenerateChecklistFromImageInputSchema>;

const ChecklistItemSchema = z.object({
  item: z.string().describe('The original checklist item from the user input.'),
  checked: z
    .boolean()
    .describe('Whether the AI determined the item is completed/clean based on the image.'),
});

const GenerateChecklistFromImageOutputSchema = z.object({
  checklist: z
    .array(ChecklistItemSchema)
    .describe('The list of checklist items with their checked status.'),
});
export type GenerateChecklistFromImageOutput = z.infer<typeof GenerateChecklistFromImageOutputSchema>;

export async function generateChecklistFromImage(
  input: GenerateChecklistFromImageInput
): Promise<GenerateChecklistFromImageOutput> {
  return generateChecklistFromImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateChecklistFromImagePrompt',
  input: {schema: GenerateChecklistFromImageInputSchema},
  output: {schema: GenerateChecklistFromImageOutputSchema},
  prompt: `You are an AI expert in cleanliness assessment. You will analyze the provided image and check items from a given checklist. Even if the image provided does not perfectly match the context of the checklist (e.g. an image of a room with a bathroom checklist), do your best to evaluate the items based on the visual information available.

Here is the image to analyze: {{media url=photoDataUri}}

Here is the checklist of items to verify. For each item, determine if it is clean or complete based on the image. If an item cannot be verified from the image, mark it as not checked (false).
{{{customChecklist}}}

Return a JSON object with a 'checklist' array. Each object in the array should have an 'item' (the original checklist item) and a 'checked' (boolean) property.

Analyze the input image and compare it with the provided checklist. First, determine whether the image is of a bathroom or a bedroom/normal room. Then evaluate the image according to the correct checklist.

However, if you notice that the type of image does not match the type of checklist (for example, the image shows a bedroom but the checklist is for a bathroom, or the checklist is for a bedroom but the image is of a bathroom), then do not evaluate any checklist items.
In this case, return only one suggestion: The checklist type does not match the image. Please provide the correct checklist for this room.
`,
});

const generateChecklistFromImageFlow = ai.defineFlow(
  {
    name: 'generateChecklistFromImageFlow',
    inputSchema: GenerateChecklistFromImageInputSchema,
    outputSchema: GenerateChecklistFromImageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
