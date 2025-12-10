import { Router } from 'express';
import {
  createShow,
  getShows,
  getShow,
  updateShow,
  deleteShow,
} from '../controllers/showController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/', getShows);
router.get('/:id', getShow);
router.post('/', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), createShow);
router.put('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), updateShow);
router.delete('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), deleteShow);

export default router;






