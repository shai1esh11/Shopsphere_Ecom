import { Router } from 'express';
import { listAddresses, createAddress } from '../controllers/address.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', listAddresses);
router.post('/', createAddress);

export default router;
