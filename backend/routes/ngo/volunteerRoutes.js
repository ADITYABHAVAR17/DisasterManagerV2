import express from 'express';
import {
  getVolunteerPool,
  getNearbyVolunteers,
  getVolunteerDetails,
  updateVolunteerStatus,
  assignVolunteer,
  getVolunteerAssignments,
  respondToAssignment,
  updateAssignmentStatus,
  addCheckIn,
  getAssignmentDetails
} from '../../controllers/ngoVolunteerController.js';
import { authenticateToken, requireRole } from '../../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Volunteer pool management - Operations Coordinator, Field Lead, Org Admin
router.get('/pool', requireRole(['org_admin', 'operations_coordinator', 'field_lead']), getVolunteerPool);
router.get('/nearby', requireRole(['org_admin', 'operations_coordinator', 'field_lead']), getNearbyVolunteers);

// Volunteer details - All authenticated users
router.get('/:id', getVolunteerDetails);

// Volunteer status - Operations Coordinator, Field Lead, Org Admin, or self
router.put('/:id/status', updateVolunteerStatus);

// Assignment management - Operations Coordinator, Field Lead, Org Admin
router.post('/:id/assign', requireRole(['org_admin', 'operations_coordinator', 'field_lead']), assignVolunteer);

// Assignment operations for volunteers
router.get('/:id/assignments', getVolunteerAssignments);
router.put('/assignments/:assignmentId/respond', respondToAssignment);
router.put('/assignments/:assignmentId/status', updateAssignmentStatus);
router.post('/assignments/:assignmentId/checkin', addCheckIn);
router.get('/assignments/:assignmentId', getAssignmentDetails);

export default router;