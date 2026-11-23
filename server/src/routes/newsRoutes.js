import { Router } from 'express';
import {
  getNews,
  createArticle,
  updateArticle,
  deleteArticle,
} from '../controllers/newsController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { validateArticlePayload } from '../middleware/validate.js';

const router = Router();

router.get('/', getNews);
router.post('/', authMiddleware, validateArticlePayload, createArticle);
router.put('/:id', authMiddleware, validateArticlePayload, updateArticle);
router.delete('/:id', authMiddleware, deleteArticle);

export default router;