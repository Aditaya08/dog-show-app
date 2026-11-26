import { Router } from 'express';
import { getCertificateData } from '../controllers/certificateController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/:showId/certificate-data', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), getCertificateData);

export default router;
