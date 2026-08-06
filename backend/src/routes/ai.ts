import { Router } from 'express';
import { getAdvice } from '../controllers/ai.js';
import { authenticateJWT } from '../middleware/auth.js';

const router = Router();

// Apply auth middleware to all AI endpoints
router.use(authenticateJWT);

router.post('/advise', getAdvice);

export default router;
