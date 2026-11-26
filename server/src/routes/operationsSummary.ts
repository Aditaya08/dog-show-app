import { Router } from 'express';
import { getOperationsSummary } from '../controllers/operationsSummaryController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/:showId/operations-summary', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), getOperationsSummary);

export default router;
