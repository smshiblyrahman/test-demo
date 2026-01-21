import { useState, useRef, useEffect } from 'react';
import { Heart, ExternalLink, Play, Pause } from 'lucide-react';
import { Track } from '../lib/types';

interface TrackCardProps {
  track: Track;
  onToggleFavorite: () => void;
}

export const TrackCard = ({ track, onToggleFavorite }: TrackCardProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handlePlayPause = () => {
    if (!track.previewUrl) return;

    if (!audioRef.current) {
      audioRef.current = new Audio(track.previewUrl);
      audioRef.current.addEventListener('ended', () => setIsPlaying(false));
    }

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative aspect-square">
        <img
          src={track.artworkUrl}
          alt={track.album}
          className="w-full h-full object-cover"
        />
        {track.previewUrl && (
          <button
            onClick={handlePlayPause}
            className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 hover:bg-opacity-50 transition-all group"
          >
            {isPlaying ? (
              <Pause size={48} className="text-white opacity-0 group-hover:opacity-100" />
            ) : (
              <Play size={48} className="text-white opacity-0 group-hover:opacity-100" />
            )}
          </button>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-lg mb-1 line-clamp-1">{track.name}</h3>
        <p className="text-gray-600 text-sm mb-2">{track.artist}</p>
        <p className="text-gray-500 text-xs mb-4">{track.album}</p>
        <div className="flex items-center justify-between">
          <button
            onClick={onToggleFavorite}
            className={`p-2 rounded-full transition-colors ${
              track.isFavorited
                ? 'text-red-500 hover:text-red-600'
                : 'text-gray-400 hover:text-red-500'
            }`}
          >
            <Heart size={20} fill={track.isFavorited ? 'currentColor' : 'none'} />
          </button>
          <a
            href={track.spotifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 text-green-500 hover:text-green-600 transition-colors"
          >
            <ExternalLink size={20} />
          </a>
        </div>
      </div>
    </div>
  );
};
