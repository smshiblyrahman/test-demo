import { useState, useEffect } from 'react';
import { HistoryList } from '../components/HistoryList';
import { SentimentDisplay } from '../components/SentimentDisplay';
import { MusicRecommendations } from '../components/MusicRecommendations';
import { useHistory } from '../hooks/useHistory';
import { AnalysisWithRecommendations } from '../lib/types';
import { X } from 'lucide-react';

export const History = () => {
  const [analyses, setAnalyses] = useState<AnalysisWithRecommendations[]>([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState<AnalysisWithRecommendations | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedSentiment, setSelectedSentiment] = useState<string>('');
  const { fetchHistory, deleteAnalysis, toggleFavorite, loading } = useHistory();

  useEffect(() => {
    loadHistory();
  }, [page, selectedSentiment]);

  const loadHistory = async () => {
    try {
      const result = await fetchHistory(page, 20, selectedSentiment || undefined);
      setAnalyses(result.analyses);
      setHasMore(result.pagination.hasMore);
    } catch (err) {
      console.error('Failed to load history:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this analysis?')) {
      try {
        await deleteAnalysis(id);
        if (selectedAnalysis?.id === id) {
          setSelectedAnalysis(null);
        }
        loadHistory();
      } catch (err) {
        console.error('Failed to delete analysis:', err);
      }
    }
  };

  const handleToggleFavorite = async (trackId: string) => {
    if (!selectedAnalysis) return;
    
    try {
      const result = await toggleFavorite(selectedAnalysis.id, trackId);
      // Update selected analysis optimistically
      const updated = {
        ...selectedAnalysis,
        recommendations: selectedAnalysis.recommendations.map(rec =>
          rec.spotify_track_id === trackId
            ? { ...rec, is_favorited: result.is_favorited }
            : rec
        ),
      };
      setSelectedAnalysis(updated);
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-center mb-8">Analysis History</h1>

        {selectedAnalysis ? (
          <div className="max-w-6xl mx-auto">
            <button
              onClick={() => setSelectedAnalysis(null)}
              className="mb-4 text-blue-600 hover:text-blue-700 flex items-center gap-2"
            >
              <X size={20} />
              Back to List
            </button>
            <div className="space-y-8">
              <SentimentDisplay
                sentiment={{
                  label: selectedAnalysis.sentiment_label as any,
                  scores: selectedAnalysis.sentiment_scores,
                  valence: selectedAnalysis.valence,
                  arousal: selectedAnalysis.arousal,
                  emotions: [],
                }}
              />
              <MusicRecommendations
                tracks={selectedAnalysis.recommendations.map(rec => ({
                  id: rec.spotify_track_id,
                  name: rec.track_name,
                  artist: rec.artist_name,
                  album: rec.album_name,
                  artworkUrl: rec.album_artwork_url,
                  previewUrl: rec.preview_url,
                  spotifyUrl: rec.spotify_url,
                  isFavorited: rec.is_favorited,
                }))}
                onToggleFavorite={handleToggleFavorite}
                loading={loading}
              />
            </div>
          </div>
        ) : (
          <HistoryList
            analyses={analyses}
            onSelect={setSelectedAnalysis}
            onDelete={handleDelete}
            onNextPage={() => setPage(p => p + 1)}
            onPrevPage={() => setPage(p => Math.max(1, p - 1))}
            hasMore={hasMore}
            currentPage={page}
            onFilterChange={(sentiment) => {
              setSelectedSentiment(sentiment);
              setPage(1);
            }}
            selectedSentiment={selectedSentiment}
          />
        )}
      </div>
    </div>
  );
};
