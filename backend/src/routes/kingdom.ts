import { Router } from 'express';
import {
  getKingdomStatus,
  getMissions,
  claimMission,
  getAchievements,
  getDashboardData
} from '../controllers/kingdom.js';
import { authenticateJWT } from '../middleware/auth.js';

const router = Router();

// Apply auth middleware to all kingdom routes
router.use(authenticateJWT);

router.get('/status', getKingdomStatus);
router.get('/missions', getMissions);
router.post('/missions/:id/claim', claimMission);
router.get('/achievements', getAchievements);
router.get('/dashboard', getDashboardData);

export default router;
