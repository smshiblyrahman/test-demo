import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';
import { validate } from '../middleware/validation.middleware';
import { sentimentAnalysisSchema, recommendationSchema } from '../types';
import {
  extractText,
  analyzeSentiment,
  getRecommendations,
  completeAnalysis,
} from '../controllers/analysis.controller';

const router = Router();

router.post('/extract-text', authMiddleware, upload.single('image'), extractText);
router.post('/sentiment', authMiddleware, validate(sentimentAnalysisSchema), analyzeSentiment);
router.post('/recommend', authMiddleware, validate(recommendationSchema), getRecommendations);
router.post('/complete', authMiddleware, upload.single('image'), completeAnalysis);

export default router;
