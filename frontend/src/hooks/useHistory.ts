import { useState } from 'react';
import api from '../lib/api';
import { AnalysisWithRecommendations } from '../lib/types';

export const useHistory = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = async (page: number = 1, limit: number = 20, sentiment?: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });
      if (sentiment) {
        params.append('sentiment', sentiment);
      }

      const response = await api.get<{
        success: boolean;
        data: {
          analyses: AnalysisWithRecommendations[];
          pagination: {
            page: number;
            limit: number;
            hasMore: boolean;
          };
        };
      }>(`/api/history?${params.toString()}`);

      return response.data.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch history';
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalysisById = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<{ success: boolean; data: AnalysisWithRecommendations }>(
        `/api/history/${id}`
      );

      return response.data.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch analysis';
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const deleteAnalysis = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/api/history/${id}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete analysis';
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (analysisId: string, trackId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.patch<{ success: boolean; data: { is_favorited: boolean } }>(
        `/api/history/${analysisId}/favorite/${trackId}`
      );

      return response.data.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to toggle favorite';
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    fetchHistory,
    fetchAnalysisById,
    deleteAnalysis,
    toggleFavorite,
  };
};
