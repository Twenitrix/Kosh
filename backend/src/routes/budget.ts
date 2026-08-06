import { Router } from 'express';
import { getBudgets, upsertBudget } from '../controllers/budget.js';
import { authenticateJWT } from '../middleware/auth.js';

const router = Router();

// Apply auth middleware to all budget routes
router.use(authenticateJWT);

router.get('/', getBudgets);
router.post('/', upsertBudget);

export default router;
