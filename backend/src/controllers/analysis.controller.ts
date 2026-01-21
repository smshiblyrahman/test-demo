import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { ocrService } from '../services/ocr.service';
import { sentimentService } from '../services/sentiment.service';
import { musicService } from '../services/music.service';
import { supabaseAdmin } from '../utils/supabase';
import { sentimentAnalysisSchema, recommendationSchema } from '../types';

export const extractText = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const file = req.file;
    
    if (!file) {
      res.status(400).json({ success: false, error: 'No file uploaded' });
      return;
    }

    await ocrService.initialize();
    const result = await ocrService.extractText(file.buffer);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to extract text',
    });
  }
};

export const analyzeSentiment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { text } = sentimentAnalysisSchema.parse(req.body);
    
    const result = await sentimentService.analyze(text);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to analyze sentiment',
    });
  }
};

export const getRecommendations = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { sentiment, valence, arousal, limit } = recommendationSchema.parse(req.body);
    
    const tracks = await musicService.getRecommendations(sentiment, valence, arousal, limit);

    res.json({
      success: true,
      data: tracks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get recommendations',
    });
  }
};

export const completeAnalysis = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const file = req.file;
    if (!file) {
      res.status(400).json({ success: false, error: 'No file uploaded' });
      return;
    }

    // Step 1: Extract text
    await ocrService.initialize();
    const ocrResult = await ocrService.extractText(file.buffer);

    if (!ocrResult.text) {
      res.status(400).json({ success: false, error: 'No text extracted from image' });
      return;
    }

    // Step 2: Analyze sentiment
    const sentimentResult = await sentimentService.analyze(ocrResult.text);

    // Step 3: Get recommendations
    const tracks = await musicService.getRecommendations(
      sentimentResult.label,
      sentimentResult.valence,
      sentimentResult.arousal
    );

    // Step 4: Save to database
    const { data: analysis, error: analysisError } = await supabaseAdmin
      .from('analyses')
      .insert({
        user_id: userId,
        extracted_text: ocrResult.text,
        sentiment_label: sentimentResult.label,
        sentiment_scores: sentimentResult.scores,
        valence: sentimentResult.valence,
        arousal: sentimentResult.arousal,
        confidence: ocrResult.confidence,
      })
      .select()
      .single();

    if (analysisError || !analysis) {
      throw new Error(`Failed to save analysis: ${analysisError?.message}`);
    }

    // Step 5: Save recommendations
    const recommendations = tracks.map(track => ({
      analysis_id: analysis.id,
      spotify_track_id: track.id,
      track_name: track.name,
      artist_name: track.artist,
      album_name: track.album,
      album_artwork_url: track.artworkUrl,
      preview_url: track.previewUrl,
      spotify_url: track.spotifyUrl,
      is_favorited: false,
    }));

    const { error: recError } = await supabaseAdmin
      .from('recommendations')
      .insert(recommendations);

    if (recError) {
      throw new Error(`Failed to save recommendations: ${recError.message}`);
    }

    res.json({
      success: true,
      data: {
        analysis: {
          id: analysis.id,
          extractedText: ocrResult.text,
          textPreview: analysis.text_preview,
          sentiment: sentimentResult,
          confidence: ocrResult.confidence,
        },
        recommendations: tracks,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to complete analysis',
    });
  }
};
