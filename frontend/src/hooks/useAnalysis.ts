import { useState } from 'react';
import api from '../lib/api';
import { SentimentResult, Track } from '../lib/types';

export const useAnalysis = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadImage = async (file: File) => {
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await api.post<{ success: boolean; data: { text: string; confidence: number } }>(
        '/api/analysis/extract-text',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      return response.data.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to upload image';
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const analyzeSentiment = async (text: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post<{ success: boolean; data: SentimentResult }>(
        '/api/analysis/sentiment',
        { text }
      );

      return response.data.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to analyze sentiment';
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const getRecommendations = async (
    sentiment: string,
    valence: number,
    arousal: number,
    limit: number = 20
  ) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post<{ success: boolean; data: Array<{
        id: string;
        name: string;
        artist: string;
        album: string;
        artworkUrl: string;
        previewUrl: string | null;
        spotifyUrl: string;
      }> }>(
        '/api/analysis/recommend',
        { sentiment, valence, arousal, limit }
      );

      return response.data.data.map(track => ({
        ...track,
        isFavorited: false,
      }));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to get recommendations';
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const completeAnalysis = async (file: File) => {
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await api.post<{
        success: boolean;
        data: {
          analysis: {
            id: string;
            extractedText: string;
            textPreview: string;
            sentiment: SentimentResult;
            confidence: number;
          };
          recommendations: Array<{
            id: string;
            name: string;
            artist: string;
            album: string;
            artworkUrl: string;
            previewUrl: string | null;
            spotifyUrl: string;
          }>;
        };
      }>(
        '/api/analysis/complete',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      return {
        ...response.data.data,
        recommendations: response.data.data.recommendations.map(track => ({
          ...track,
          isFavorited: false,
        })),
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to complete analysis';
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    uploadImage,
    analyzeSentiment,
    getRecommendations,
    completeAnalysis,
  };
};
