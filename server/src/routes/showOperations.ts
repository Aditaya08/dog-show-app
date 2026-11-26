import { Router } from 'express';
import {
  createJudgeAssignment,
  createShowRing,
  deleteJudgeAssignment,
  deleteShowRing,
  getJudgeAssignments,
  getShowRings,
  updateJudgeAssignment,
  updateShowRing,
} from '../controllers/showOperationsController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();
const requireAdmin = authorize('ADMIN', 'SUPER_ADMIN');

router.route('/:showId/rings')
  .get(authenticate, requireAdmin, getShowRings)
  .post(authenticate, requireAdmin, createShowRing);

router.route('/:showId/judge-assignments')
  .get(authenticate, requireAdmin, getJudgeAssignments)
  .post(authenticate, requireAdmin, createJudgeAssignment);

router.route('/:showId/rings/:ringId')
  .put(authenticate, requireAdmin, updateShowRing)
  .delete(authenticate, requireAdmin, deleteShowRing);

router.route('/:showId/judge-assignments/:assignmentId')
  .put(authenticate, requireAdmin, updateJudgeAssignment)
  .delete(authenticate, requireAdmin, deleteJudgeAssignment);

export default router;
