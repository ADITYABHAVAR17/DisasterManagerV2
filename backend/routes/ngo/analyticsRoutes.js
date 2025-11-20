import express from 'express';
import {
  getDashboardAnalytics,
  getDetailedAnalytics,
  exportAnalytics,
  getPerformanceMetrics,
  getVolunteerAnalytics,
  getRequestAnalytics
} from '../../controllers/ngoAnalyticsController.js';
import { authenticateToken, requireRole } from '../../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Dashboard analytics - All authenticated users
router.get('/', getDashboardAnalytics);

// Detailed analytics - Data Officer, Operations Coordinator, Org Admin
router.get('/detailed', requireRole(['org_admin', 'operations_coordinator', 'data_officer']), getDetailedAnalytics);

// Performance metrics - Data Officer, Operations Coordinator, Org Admin
router.get('/performance', requireRole(['org_admin', 'operations_coordinator', 'data_officer']), getPerformanceMetrics);

// Volunteer analytics - Operations Coordinator, Field Lead, Org Admin
router.get('/volunteers', requireRole(['org_admin', 'operations_coordinator', 'field_lead']), getVolunteerAnalytics);

// Request analytics - Data Officer, Operations Coordinator, Org Admin
router.get('/requests', requireRole(['org_admin', 'operations_coordinator', 'data_officer']), getRequestAnalytics);

// Export functionality - Data Officer, Org Admin
router.get('/export', requireRole(['org_admin', 'data_officer']), exportAnalytics);

export default router;