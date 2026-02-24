'use server';
/**
 * @fileOverview This flow provides personalized dance style and practice routine recommendations
 * based on a student's registered preferences.
 *
 * - personalizedDanceRecommendation - The main function to call for recommendations.
 * - PersonalizedDanceRecommendationInput - The input type for the recommendation function.
 * - PersonalizedDanceRecommendationOutput - The return type for the recommendation function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const PersonalizedDanceRecommendationInputSchema = z.object({
  danceStyle: z.string().describe('The student\'s current preferred dance style (e.g., Hip-Hop, Classical, Contemporary).'),
  experienceLevel: z.enum(['Beginner', 'Intermediate', 'Advanced']).describe('The student\'s experience level in dance.'),
  batchPreference: z.enum(['Morning', 'Evening', 'Weekend']).describe('The student\'s preferred batch timing (e.g., Morning, Evening, Weekend).'),
});
export type PersonalizedDanceRecommendationInput = z.infer<typeof PersonalizedDanceRecommendationInputSchema>;

const PersonalizedDanceRecommendationOutputSchema = z.object({
  danceStyleRecommendations: z.array(
    z.object({
      name: z.string().describe('The name of the recommended dance style.'),
      description: z.string().describe('A brief description of why this dance style is recommended.'),
    })
  ).describe('A list of new dance styles recommended for the student.'),
  practiceRoutineRecommendations: z.array(
    z.object({
      title: z.string().describe('The title of the recommended practice routine.'),
      description: z.string().describe('A detailed description of the practice routine, tailored to the student\'s preferences and experience level.'),
    })
  ).describe('A list of personalized practice routines recommended for the student.'),
});
export type PersonalizedDanceRecommendationOutput = z.infer<typeof PersonalizedDanceRecommendationOutputSchema>;

export async function personalizedDanceRecommendation(input: PersonalizedDanceRecommendationInput): Promise<PersonalizedDanceRecommendationOutput> {
  return personalizedDanceRecommendationFlow(input);
}

const personalizedDanceRecommendationPrompt = ai.definePrompt({
  name: 'personalizedDanceRecommendationPrompt',
  input: { schema: PersonalizedDanceRecommendationInputSchema },
  output: { schema: PersonalizedDanceRecommendationOutputSchema },
  prompt: `You are an expert dance academy advisor. Your goal is to provide personalized recommendations for new dance styles to explore and tailored practice routines.
Consider the student's current preferences to give the best advice.

Student Preferences:
- Current Dance Style: {{{danceStyle}}}
- Experience Level: {{{experienceLevel}}}
- Batch Preference: {{{batchPreference}}}

Based on these preferences, suggest:
1.  **New Dance Styles**: Recommend 2-3 new dance styles that might complement their current style or offer a natural progression, explaining why each is a good fit.
2.  **Personalized Practice Routines**: Suggest 2-3 specific practice routines that the student can do to improve their skills, specifically considering their current experience level and preferred batch timing for practical application.

Ensure your recommendations are encouraging and actionable.
`,
});

const personalizedDanceRecommendationFlow = ai.defineFlow(
  {
    name: 'personalizedDanceRecommendationFlow',
    inputSchema: PersonalizedDanceRecommendationInputSchema,
    outputSchema: PersonalizedDanceRecommendationOutputSchema,
  },
  async (input) => {
    const { output } = await personalizedDanceRecommendationPrompt(input);
    return output!;
  }
);
