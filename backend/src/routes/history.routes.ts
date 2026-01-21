import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import {
  getHistory,
  getAnalysisById,
  deleteAnalysis,
  toggleFavorite,
} from '../controllers/history.controller';

const router = Router();

router.get('/', authMiddleware, getHistory);
router.get('/:id', authMiddleware, getAnalysisById);
router.delete('/:id', authMiddleware, deleteAnalysis);
router.patch('/:analysisId/favorite/:trackId', authMiddleware, toggleFavorite);

export default router;
