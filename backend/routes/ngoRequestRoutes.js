import express from 'express';
import {
  getTriageQueue,
  createRequest,
  triageRequest,
  assignVolunteers,
  getRequestDetails,
  updateRequestStatus,
  getRequestsForMap,
  transferRequest
} from '../controllers/ngoRequestController.js';
import { authNGOMiddleware, checkNGORole } from '../middleware/ngoAuthMiddleware.js';

const router = express.Router();

// Public route for creating requests
router.post('/', createRequest);

// Protected routes
router.use(authNGOMiddleware);

// Triage and request management (Operations Coordinator, Org Admin)
router.get('/triage', checkNGORole(['operations-coordinator', 'org-admin']), getTriageQueue);
router.put('/:id/triage', checkNGORole(['operations-coordinator', 'org-admin']), triageRequest);
router.post('/:id/assign', checkNGORole(['operations-coordinator', 'org-admin']), assignVolunteers);
router.post('/:id/transfer', checkNGORole(['operations-coordinator', 'org-admin']), transferRequest);

// Request details and updates (All roles)
router.get('/map', getRequestsForMap);
router.get('/:id', getRequestDetails);
router.put('/:id/status', updateRequestStatus);

export default router;