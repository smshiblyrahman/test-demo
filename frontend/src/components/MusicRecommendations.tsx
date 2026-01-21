import { TrackCard } from './TrackCard';
import { Track } from '../lib/types';

interface MusicRecommendationsProps {
  tracks: Track[];
  onToggleFavorite: (trackId: string) => void;
  loading?: boolean;
}

export const MusicRecommendations = ({
  tracks,
  onToggleFavorite,
  loading,
}: MusicRecommendationsProps) => {
  if (loading) {
    return (
      <div className="w-full max-w-6xl mx-auto">
        <h2 className="text-2xl font-bold mb-6">Music Recommendations</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-gray-200 rounded-lg aspect-square animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (tracks.length === 0) {
    return (
      <div className="w-full max-w-6xl mx-auto text-center py-12">
        <p className="text-gray-500 text-lg">No recommendations available</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Music Recommendations</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {tracks.map((track) => (
          <TrackCard
            key={track.id}
            track={track}
            onToggleFavorite={() => onToggleFavorite(track.id)}
          />
        ))}
      </div>
    </div>
  );
};
