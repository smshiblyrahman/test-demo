import SpotifyWebApi from 'spotify-web-api-node';
import { SentimentLabel } from '../types';

interface SpotifyTrack {
  id: string;
  name: string;
  artists: Array<{ name: string }>;
  album: {
    name: string;
    images: Array<{ url: string }>;
  };
  preview_url: string | null;
  external_urls: {
    spotify: string;
  };
  popularity: number;
}

export interface TrackResult {
  id: string;
  name: string;
  artist: string;
  album: string;
  artworkUrl: string;
  previewUrl: string | null;
  spotifyUrl: string;
}

export class MusicService {
  private spotifyApi: SpotifyWebApi;
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;

  constructor() {
    const clientId = process.env.SPOTIFY_CLIENT_ID;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      throw new Error('Spotify credentials are required');
    }

    this.spotifyApi = new SpotifyWebApi({
      clientId,
      clientSecret,
    });
  }

  private async ensureAccessToken(): Promise<void> {
    const now = Date.now();
    
    if (this.accessToken && now < this.tokenExpiry) {
      return;
    }

    try {
      const data = await this.spotifyApi.clientCredentialsGrant();
      this.accessToken = data.body.access_token;
      this.spotifyApi.setAccessToken(this.accessToken);
      // Set expiry 5 minutes before actual expiry for safety
      this.tokenExpiry = now + (data.body.expires_in - 300) * 1000;
    } catch (error) {
      throw new Error(`Failed to get Spotify access token: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private mapSentimentToSpotifyParams(sentiment: SentimentLabel): {
    seedGenres: string[];
    targetValence: number;
    targetEnergy: number;
    targetTempo?: number;
    minPopularity: number;
  } {
    const params: {
      seedGenres: string[];
      targetValence: number;
      targetEnergy: number;
      targetTempo?: number;
      minPopularity: number;
    } = {
      seedGenres: [],
      targetValence: 0.5,
      targetEnergy: 0.5,
      minPopularity: 30,
    };

    switch (sentiment) {
      case 'Happy':
        params.seedGenres = ['pop', 'dance', 'indie-pop'];
        params.targetValence = 0.8;
        params.targetEnergy = 0.7;
        params.targetTempo = 120;
        break;
      case 'Sad':
        params.seedGenres = ['sad', 'indie', 'acoustic'];
        params.targetValence = 0.2;
        params.targetEnergy = 0.3;
        params.targetTempo = 70;
        break;
      case 'Energetic':
        params.seedGenres = ['rock', 'electronic', 'hip-hop'];
        params.targetValence = 0.6;
        params.targetEnergy = 0.9;
        params.targetTempo = 140;
        break;
      case 'Calm':
        params.seedGenres = ['ambient', 'chill', 'acoustic'];
        params.targetValence = 0.5;
        params.targetEnergy = 0.2;
        params.targetTempo = 80;
        break;
      case 'Tense':
        params.seedGenres = ['metal', 'punk', 'electronic'];
        params.targetValence = 0.3;
        params.targetEnergy = 0.8;
        params.targetTempo = 150;
        break;
      case 'Romantic':
        params.seedGenres = ['r-n-b', 'pop', 'soul'];
        params.targetValence = 0.7;
        params.targetEnergy = 0.4;
        params.targetTempo = 90;
        break;
      case 'Dark':
        params.seedGenres = ['metal', 'goth', 'dark-ambient'];
        params.targetValence = 0.2;
        params.targetEnergy = 0.6;
        params.targetTempo = 100;
        break;
      case 'Uplifting':
        params.seedGenres = ['pop', 'indie-pop', 'folk'];
        params.targetValence = 0.9;
        params.targetEnergy = 0.6;
        params.targetTempo = 110;
        break;
    }

    return params;
  }

  async getRecommendations(
    sentiment: SentimentLabel,
    valence: number,
    arousal: number,
    limit: number = 20
  ): Promise<TrackResult[]> {
    await this.ensureAccessToken();

    const params = this.mapSentimentToSpotifyParams(sentiment);
    
    // Adjust based on actual valence and arousal
    params.targetValence = Math.max(0, Math.min(1, valence));
    params.targetEnergy = Math.max(0, Math.min(1, arousal));

    try {
      const data = await this.spotifyApi.getRecommendations({
        seed_genres: params.seedGenres,
        target_valence: params.targetValence,
        target_energy: params.targetEnergy,
        target_tempo: params.targetTempo,
        min_popularity: params.minPopularity,
        limit,
      });

      const tracks = data.body.tracks as SpotifyTrack[];

      return tracks.map((track) => ({
        id: track.id,
        name: track.name,
        artist: track.artists.map(a => a.name).join(', '),
        album: track.album.name,
        artworkUrl: track.album.images[0]?.url || '',
        previewUrl: track.preview_url,
        spotifyUrl: track.external_urls.spotify,
      }));
    } catch (error) {
      throw new Error(`Failed to get Spotify recommendations: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

export const musicService = new MusicService();
