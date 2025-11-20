import express from 'express';
import {
  getOrganizationDetails,
  updateOrganizationProfile,
  getTeamMembers,
  inviteTeamMember,
  updateTeamMemberRole,
  removeTeamMember,
  getInventory,
  updateInventoryItem,
  getPartnerships,
  addPartnership,
  updatePartnership,
  getCoverageAreas,
  updateCoverageAreas
} from '../../controllers/ngoOrganizationController.js';
import { authenticateToken, requireRole } from '../../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Organization profile - All authenticated users can view, only Org Admin can update
router.get('/profile', getOrganizationDetails);
router.put('/profile', requireRole(['org_admin']), updateOrganizationProfile);

// Team management - Operations Coordinator, Org Admin
router.get('/team', requireRole(['org_admin', 'operations_coordinator']), getTeamMembers);
router.post('/team/invite', requireRole(['org_admin']), inviteTeamMember);
router.put('/team/:memberId/role', requireRole(['org_admin']), updateTeamMemberRole);
router.delete('/team/:memberId', requireRole(['org_admin']), removeTeamMember);

// Inventory management - Operations Coordinator, Data Officer, Org Admin
router.get('/inventory', requireRole(['org_admin', 'operations_coordinator', 'data_officer']), getInventory);
router.put('/inventory/:itemId', requireRole(['org_admin', 'operations_coordinator', 'data_officer']), updateInventoryItem);

// Partnership management - Operations Coordinator, Org Admin
router.get('/partnerships', requireRole(['org_admin', 'operations_coordinator']), getPartnerships);
router.post('/partnerships', requireRole(['org_admin']), addPartnership);
router.put('/partnerships/:partnershipId', requireRole(['org_admin']), updatePartnership);

// Coverage areas - Operations Coordinator, Data Officer, Org Admin
router.get('/coverage', requireRole(['org_admin', 'operations_coordinator', 'data_officer']), getCoverageAreas);
router.put('/coverage', requireRole(['org_admin', 'operations_coordinator']), updateCoverageAreas);

export default router;