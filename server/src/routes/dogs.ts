import { Router } from 'express';
import {
  createDog,
  getDogs,
  getDog,
  updateDog,
  deleteDog,
  getBreeds,
} from '../controllers/dogController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/breeds', getBreeds);
router.get('/', authenticate, getDogs);
router.get('/:id', authenticate, getDog);
router.post('/', authenticate, createDog);
router.put('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), updateDog);
router.delete('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), deleteDog);

export default router;






