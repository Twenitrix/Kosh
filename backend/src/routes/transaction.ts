import { Router } from 'express';
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction
} from '../controllers/transaction.js';
import { authenticateJWT } from '../middleware/auth.js';

const router = Router();

// Apply auth middleware to all transaction routes
router.use(authenticateJWT);

router.get('/', getTransactions);
router.post('/', createTransaction);
router.patch('/:id', updateTransaction);
router.delete('/:id', deleteTransaction);

export default router;
