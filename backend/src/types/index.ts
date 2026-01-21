import { z } from 'zod';

export const extractTextSchema = z.object({
  // File validation handled by multer middleware
});

export const sentimentAnalysisSchema = z.object({
  text: z.string().min(1, 'Text is required').max(10000, 'Text is too long'),
});

export const recommendationSchema = z.object({
  sentiment: z.enum(['Happy', 'Sad', 'Energetic', 'Calm', 'Tense', 'Romantic', 'Dark', 'Uplifting']),
  valence: z.number().min(-1).max(1),
  arousal: z.number().min(0).max(1),
  limit: z.number().int().min(1).max(50).optional().default(20),
});

export const favoriteSchema = z.object({
  isFavorited: z.boolean(),
});

export type SentimentLabel = 'Happy' | 'Sad' | 'Energetic' | 'Calm' | 'Tense' | 'Romantic' | 'Dark' | 'Uplifting';
