import axios from 'axios';
import { SentimentResult, SentimentLabel } from '../types';

interface HuggingFaceResponse {
  label: string;
  score: number;
}

export class SentimentService {
  private readonly apiUrl = 'https://api-inference.huggingface.co/models/cardiffnlp/twitter-roberta-base-sentiment-latest';
  private readonly apiKey: string;
  private cache: Map<string, SentimentResult> = new Map();

  constructor() {
    const apiKey = process.env.HUGGING_FACE_API_KEY;
    if (!apiKey) {
      throw new Error('HUGGING_FACE_API_KEY environment variable is required');
    }
    this.apiKey = apiKey;
  }

  private async callAPI(text: string, retries = 3): Promise<HuggingFaceResponse[]> {
    for (let i = 0; i < retries; i++) {
      try {
        const response = await axios.post<HuggingFaceResponse[]>(
          this.apiUrl,
          { inputs: text },
          {
            headers: {
              Authorization: `Bearer ${this.apiKey}`,
              'Content-Type': 'application/json',
            },
            timeout: 30000,
          }
        );

        if (Array.isArray(response.data) && response.data.length > 0) {
          return response.data;
        }

        // Handle rate limiting
        if (response.status === 503) {
          const waitTime = Math.pow(2, i) * 1000; // Exponential backoff
          await new Promise(resolve => setTimeout(resolve, waitTime));
          continue;
        }

        throw new Error('Invalid response from Hugging Face API');
      } catch (error) {
        if (axios.isAxiosError(error)) {
          if (error.response?.status === 503 && i < retries - 1) {
            const waitTime = Math.pow(2, i) * 1000;
            await new Promise(resolve => setTimeout(resolve, waitTime));
            continue;
          }
          throw new Error(`Hugging Face API error: ${error.message}`);
        }
        throw error;
      }
    }
    throw new Error('Failed to get sentiment analysis after retries');
  }

  async analyze(text: string): Promise<SentimentResult> {
    // Check cache
    const cacheKey = text.toLowerCase().trim();
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    const results = await this.callAPI(text);

    // Map Hugging Face labels to our format
    const scores = {
      positive: 0,
      neutral: 0,
      negative: 0,
    };

    results.forEach((result) => {
      const label = result.label.toLowerCase();
      if (label.includes('positive')) {
        scores.positive = result.score;
      } else if (label.includes('neutral')) {
        scores.neutral = result.score;
      } else if (label.includes('negative')) {
        scores.negative = result.score;
      }
    });

    const mood = this.mapToMusicMood(scores);
    const { valence, arousal } = this.calculateValenceArousal(scores);
    const emotions = this.deriveEmotions(mood, scores);

    const result: SentimentResult = {
      label: mood,
      scores,
      valence,
      arousal,
      emotions,
    };

    // Cache result
    this.cache.set(cacheKey, result);

    return result;
  }

  private mapToMusicMood(scores: { positive: number; neutral: number; negative: number }): SentimentLabel {
    const { positive, neutral, negative } = scores;
    const netSentiment = positive - negative;

    if (netSentiment > 0.3) {
      if (positive > 0.7) return 'Uplifting';
      if (positive > 0.5) return 'Happy';
      return 'Energetic';
    } else if (netSentiment < -0.3) {
      if (negative > 0.7) return 'Dark';
      if (negative > 0.5) return 'Sad';
      return 'Tense';
    } else {
      if (neutral > 0.6) return 'Calm';
      if (positive > negative) return 'Romantic';
      return 'Calm';
    }
  }

  private calculateValenceArousal(scores: { positive: number; neutral: number; negative: number }): { valence: number; arousal: number } {
    const { positive, neutral, negative } = scores;
    
    // Valence: -1 (very negative) to 1 (very positive)
    const valence = positive - negative;
    
    // Arousal: 0 (calm) to 1 (energetic)
    // Higher when there's strong emotion (either positive or negative)
    const arousal = Math.max(positive, negative);

    return {
      valence: Math.max(-1, Math.min(1, valence)),
      arousal: Math.max(0, Math.min(1, arousal)),
    };
  }

  private deriveEmotions(mood: SentimentLabel, scores: { positive: number; neutral: number; negative: number }): string[] {
    const emotions: string[] = [];
    const { positive, neutral, negative } = scores;

    switch (mood) {
      case 'Happy':
        emotions.push('joy', 'excitement', 'contentment');
        break;
      case 'Sad':
        emotions.push('melancholy', 'nostalgia', 'reflection');
        break;
      case 'Energetic':
        emotions.push('excitement', 'motivation', 'intensity');
        break;
      case 'Calm':
        emotions.push('peace', 'serenity', 'relaxation');
        break;
      case 'Tense':
        emotions.push('anxiety', 'suspense', 'urgency');
        break;
      case 'Romantic':
        emotions.push('love', 'passion', 'intimacy');
        break;
      case 'Dark':
        emotions.push('gloom', 'mystery', 'intensity');
        break;
      case 'Uplifting':
        emotions.push('hope', 'inspiration', 'optimism');
        break;
    }

    // Add intensity-based emotions
    if (positive > 0.7) emotions.push('euphoria');
    if (negative > 0.7) emotions.push('despair');
    if (neutral > 0.7) emotions.push('balance');

    return emotions;
  }
}

export const sentimentService = new SentimentService();
