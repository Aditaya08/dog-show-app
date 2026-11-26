import { Router } from 'express';
import { createRuleProfile, getRuleProfiles, getRuleProfileTemplates, previewRuleProfile } from '../controllers/ruleProfileController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();
const requireAdmin = authorize('ADMIN', 'SUPER_ADMIN');

router.get('/rule-profiles/templates', authenticate, requireAdmin, getRuleProfileTemplates);
router.get('/:showId/rule-profiles', authenticate, requireAdmin, getRuleProfiles);
router.post('/:showId/rule-profiles', authenticate, requireAdmin, createRuleProfile);
router.post('/:showId/rule-profiles/:version/preview', authenticate, requireAdmin, previewRuleProfile);

export default router;
