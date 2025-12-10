import { Router } from 'express';
import {
  createRegistration,
  getRegistrations,
  getRegistration,
  getRegistrationsByShow,
  searchRegistrations,
  validateExhibitNumber,
  updateRegistration,
  deleteRegistration,
} from '../controllers/registrationController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// CRITICAL: Search endpoint for autocomplete in award cells
router.get('/shows/:showId/registrations/search', searchRegistrations);

// CRITICAL: Validate exhibit number endpoint
router.get('/shows/:showId/registrations/validate', validateExhibitNumber);

// Get all registrations for a show (for dog list page)
router.get('/shows/:showId/dogs', getRegistrationsByShow);

// Create new registration
router.post('/shows/:showId/dogs', authenticate, createRegistration);

// Standard CRUD routes
router.get('/', authenticate, getRegistrations);
router.get('/:id', authenticate, getRegistration);
router.put('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), updateRegistration);
router.delete('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), deleteRegistration);

export default router;






