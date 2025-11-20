import express from 'express';
import {
  getVolunteers,
  getNearbyVolunteers,
  getVolunteerAssignments,
  respondToAssignment,
  updateAssignmentStatus,
  addVolunteerCheckIn,
  getVolunteerStats
} from '../controllers/ngoVolunteerController.js';
import { authNGOMiddleware, checkNGORole } from '../middleware/ngoAuthMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(authNGOMiddleware);

// Volunteer management (Org Admin, Operations Coordinator)
router.get('/', checkNGORole(['org-admin', 'operations-coordinator']), getVolunteers);
router.get('/nearby', checkNGORole(['org-admin', 'operations-coordinator']), getNearbyVolunteers);

// Assignment management
router.get('/:id/assignments', getVolunteerAssignments);
router.get('/:id/stats', getVolunteerStats);

// Volunteer assignment responses (Field Lead, Volunteer)
router.put('/assignments/:assignmentId/respond', 
  checkNGORole(['field-lead', 'volunteer', 'operations-coordinator']), 
  respondToAssignment
);

router.put('/assignments/:assignmentId/status', 
  checkNGORole(['field-lead', 'volunteer', 'operations-coordinator']), 
  updateAssignmentStatus
);

router.post('/assignments/:assignmentId/checkin', 
  checkNGORole(['field-lead', 'volunteer', 'operations-coordinator']), 
  addVolunteerCheckIn
);

export default router;