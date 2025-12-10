import { Router } from 'express';
import {
  getShowEntryReport,
  getBreedDistribution,
  getClassDistribution,
  getGroupDistribution,
  getAwardsSummary,
  getJudgesBook,
} from '../controllers/reportController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/show/:showId/entries', authenticate, getShowEntryReport);
router.get('/breed-distribution', authenticate, getBreedDistribution);
router.get('/class-distribution', authenticate, getClassDistribution);
router.get('/group-distribution', authenticate, getGroupDistribution);
router.get('/awards-summary', authenticate, getAwardsSummary);
router.get('/show/:showId/judges-book', authenticate, getJudgesBook);

export default router;






