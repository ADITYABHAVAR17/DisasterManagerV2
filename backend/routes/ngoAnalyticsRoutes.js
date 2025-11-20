import express from 'express';
import {
  getDashboardAnalytics,
  getRequestHotspots,
  getVolunteerAnalytics,
  exportAnalyticsData,
  getResponseTrends
} from '../controllers/ngoAnalyticsController.js';
import { authNGOMiddleware, checkNGORole } from '../middleware/ngoAuthMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(authNGOMiddleware);

// Dashboard analytics (All roles)
router.get('/dashboard', getDashboardAnalytics);

// Detailed analytics (Data Officer, Org Admin)
router.get('/hotspots', checkNGORole(['data-officer', 'org-admin']), getRequestHotspots);
router.get('/volunteers', checkNGORole(['data-officer', 'org-admin']), getVolunteerAnalytics);
router.get('/response-trends', checkNGORole(['data-officer', 'org-admin']), getResponseTrends);

// Export functionality (Data Officer, Org Admin)
router.get('/export', checkNGORole(['data-officer', 'org-admin']), exportAnalyticsData);

export default router;