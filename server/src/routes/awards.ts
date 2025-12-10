import { Router } from 'express';
import {
  createAward,
  getAwards,
  getAward,
  getAwardsByShow,
  getAwardGridData,
  updateAward,
  deleteAward,
} from '../controllers/awardController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// CRITICAL: Get grid data for award judging page
router.get('/shows/:showId/awards/grid-data', getAwardGridData);

// Standard routes
router.get('/', getAwards);
router.get('/show/:showId', getAwardsByShow);
router.get('/:id', getAward);
router.post('/', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), createAward);
router.put('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), updateAward);
router.delete('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), deleteAward);

export default router;






