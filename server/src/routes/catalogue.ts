import { Router } from 'express';
import { exportCatalogue } from '../controllers/catalogueController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/:showId/catalogue.csv', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), exportCatalogue);

export default router;
