import { Router } from 'express';
import { listProducts, getProductBySlug, listCategories, createReview } from '../controllers/products.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', listProducts);
router.get('/categories', listCategories);
router.get('/:slug', getProductBySlug);
router.post('/:slug/reviews', requireAuth, createReview);

export default router;
