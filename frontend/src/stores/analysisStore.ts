import { create } from 'zustand';
import { SentimentResult, Track } from '../lib/types';

interface AnalysisState {
  extractedText: string;
  confidence: number;
  sentiment: SentimentResult | null;
  recommendations: Track[];
  setExtractedText: (text: string, confidence: number) => void;
  setSentiment: (sentiment: SentimentResult) => void;
  setRecommendations: (recommendations: Track[]) => void;
  reset: () => void;
}

export const useAnalysisStore = create<AnalysisState>((set) => ({
  extractedText: '',
  confidence: 0,
  sentiment: null,
  recommendations: [],
  setExtractedText: (text, confidence) => set({ extractedText: text, confidence }),
  setSentiment: (sentiment) => set({ sentiment }),
  setRecommendations: (recommendations) => set({ recommendations }),
  reset: () => set({
    extractedText: '',
    confidence: 0,
    sentiment: null,
    recommendations: [],
  }),
}));
