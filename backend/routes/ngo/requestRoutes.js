import express from 'express';
import {
  getTriageQueue,
  updateRequestPriority,
  assignRequest,
  getRequestDetails,
  updateRequestStatus,
  addRequestNote,
  getAssignedRequests,
  getRequestHistory
} from '../../controllers/ngoRequestController.js';
import { authenticateToken, requireRole } from '../../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Triage management - Operations Coordinator, Field Lead, Data Officer, Org Admin
router.get('/triage', requireRole(['org_admin', 'operations_coordinator', 'field_lead', 'data_officer']), getTriageQueue);
router.put('/:id/priority', requireRole(['org_admin', 'operations_coordinator', 'field_lead']), updateRequestPriority);

// Request assignment - Operations Coordinator, Field Lead, Org Admin
router.post('/:id/assign', requireRole(['org_admin', 'operations_coordinator', 'field_lead']), assignRequest);

// Request details - All authenticated users
router.get('/:id', getRequestDetails);

// Request status updates - Operations Coordinator, Field Lead, Data Officer, Org Admin
router.put('/:id/status', requireRole(['org_admin', 'operations_coordinator', 'field_lead', 'data_officer']), updateRequestStatus);

// Request notes - All authenticated users
router.post('/:id/notes', addRequestNote);

// Assigned requests - All authenticated users
router.get('/assigned/me', getAssignedRequests);

// Request history - Operations Coordinator, Data Officer, Org Admin
router.get('/:id/history', requireRole(['org_admin', 'operations_coordinator', 'data_officer']), getRequestHistory);

export default router;