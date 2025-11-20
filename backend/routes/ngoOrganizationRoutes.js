import express from 'express';
import {
  getOrganization,
  updateOrganization,
  getInventory,
  updateInventory,
  getTeamMembers,
  updateTeamMember,
  getOrganizationStats,
  getPartnerOrganizations,
  addPartnerOrganization
} from '../controllers/ngoOrganizationController.js';
import { authNGOMiddleware, checkNGORole } from '../middleware/ngoAuthMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(authNGOMiddleware);

// Organization details (All roles can view, Org Admin can update)
router.get('/', getOrganization);
router.put('/', checkNGORole(['org-admin']), updateOrganization);

// Inventory management (Org Admin, Operations Coordinator)
router.get('/inventory', checkNGORole(['org-admin', 'operations-coordinator']), getInventory);
router.put('/inventory', checkNGORole(['org-admin', 'operations-coordinator']), updateInventory);

// Team management
router.get('/team', checkNGORole(['org-admin', 'operations-coordinator']), getTeamMembers);
router.put('/team/:userId', checkNGORole(['org-admin']), updateTeamMember);

// Statistics (All roles)
router.get('/stats', getOrganizationStats);

// Partner management (Org Admin, Operations Coordinator can view; Org Admin can add)
router.get('/partners', checkNGORole(['org-admin', 'operations-coordinator']), getPartnerOrganizations);
router.post('/partners', checkNGORole(['org-admin']), addPartnerOrganization);

export default router;