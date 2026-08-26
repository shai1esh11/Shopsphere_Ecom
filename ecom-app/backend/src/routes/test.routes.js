import { Router } from 'express';
import { resetDatabase, testHealth, purgeCartsAndOrders } from '../controllers/test.controller.js';

const router = Router();

// Mounted only when ALLOW_TEST_ROUTES=true (see app.js) — never enable in production.
router.get('/health', testHealth);
router.post('/reset', resetDatabase);
router.post('/purge-carts-orders', purgeCartsAndOrders);

export default router;
