export interface Profile {
  id: string;
  username: string | null;
  spotify_refresh_token: string | null;
  created_at: string;
  updated_at: string;
}

export interface Analysis {
  id: string;
  user_id: string;
  extracted_text: string;
  text_preview: string;
  sentiment_label: string;
  sentiment_scores: {
    positive: number;
    neutral: number;
    negative: number;
  };
  valence: number;
  arousal: number;
  confidence: number;
  created_at: string;
}

export interface Recommendation {
  id: string;
  analysis_id: string;
  spotify_track_id: string;
  track_name: string;
  artist_name: string;
  album_name: string;
  album_artwork_url: string;
  preview_url: string | null;
  spotify_url: string;
  is_favorited: boolean;
  created_at: string;
}

export interface AnalysisWithRecommendations extends Analysis {
  recommendations: Recommendation[];
}

export type SentimentLabel = 'Happy' | 'Sad' | 'Energetic' | 'Calm' | 'Tense' | 'Romantic' | 'Dark' | 'Uplifting';

export interface SentimentResult {
  label: SentimentLabel;
  scores: {
    positive: number;
    neutral: number;
    negative: number;
  };
  valence: number;
  arousal: number;
  emotions: string[];
}

export interface Track {
  id: string;
  name: string;
  artist: string;
  album: string;
  artworkUrl: string;
  previewUrl: string | null;
  spotifyUrl: string;
  isFavorited: boolean;
}
