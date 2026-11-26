import { Router } from 'express';
import { getShowResults } from '../controllers/resultController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/:showId/results', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), getShowResults);

export default router;
