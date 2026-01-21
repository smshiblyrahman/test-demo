import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { supabaseAdmin } from '../utils/supabase';

export const getHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const sentiment = req.query.sentiment as string | undefined;
    const offset = (page - 1) * limit;

    let query = supabaseAdmin
      .from('analyses')
      .select('*, recommendations(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (sentiment) {
      query = query.eq('sentiment_label', sentiment);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Failed to fetch history: ${error.message}`);
    }

    res.json({
      success: true,
      data: {
        analyses: data || [],
        pagination: {
          page,
          limit,
          hasMore: (data?.length || 0) === limit,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch history',
    });
  }
};

export const getAnalysisById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const analysisId = req.params.id;

    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const { data, error } = await supabaseAdmin
      .from('analyses')
      .select('*, recommendations(*)')
      .eq('id', analysisId)
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        res.status(404).json({ success: false, error: 'Analysis not found' });
        return;
      }
      throw new Error(`Failed to fetch analysis: ${error.message}`);
    }

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch analysis',
    });
  }
};

export const deleteAnalysis = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const analysisId = req.params.id;

    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    // Verify ownership
    const { data: analysis, error: checkError } = await supabaseAdmin
      .from('analyses')
      .select('id')
      .eq('id', analysisId)
      .eq('user_id', userId)
      .single();

    if (checkError || !analysis) {
      res.status(404).json({ success: false, error: 'Analysis not found' });
      return;
    }

    // Delete analysis (cascade deletes recommendations via foreign key)
    const { error } = await supabaseAdmin
      .from('analyses')
      .delete()
      .eq('id', analysisId);

    if (error) {
      throw new Error(`Failed to delete analysis: ${error.message}`);
    }

    res.json({
      success: true,
      message: 'Analysis deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete analysis',
    });
  }
};

export const toggleFavorite = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { analysisId, trackId } = req.params;

    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    // Verify analysis ownership
    const { data: analysis, error: checkError } = await supabaseAdmin
      .from('analyses')
      .select('id')
      .eq('id', analysisId)
      .eq('user_id', userId)
      .single();

    if (checkError || !analysis) {
      res.status(404).json({ success: false, error: 'Analysis not found' });
      return;
    }

    // Get current favorite status
    const { data: recommendation, error: recError } = await supabaseAdmin
      .from('recommendations')
      .select('is_favorited')
      .eq('analysis_id', analysisId)
      .eq('spotify_track_id', trackId)
      .single();

    if (recError || !recommendation) {
      res.status(404).json({ success: false, error: 'Recommendation not found' });
      return;
    }

    // Toggle favorite
    const { data: updated, error: updateError } = await supabaseAdmin
      .from('recommendations')
      .update({ is_favorited: !recommendation.is_favorited })
      .eq('analysis_id', analysisId)
      .eq('spotify_track_id', trackId)
      .select()
      .single();

    if (updateError) {
      throw new Error(`Failed to update favorite: ${updateError.message}`);
    }

    res.json({
      success: true,
      data: updated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to toggle favorite',
    });
  }
};
