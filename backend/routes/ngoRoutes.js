import express from 'express';
import authRoutes from './ngo/authRoutes.js';
import requestRoutes from './ngo/requestRoutes.js';
import volunteerRoutes from './ngo/volunteerRoutes.js';
import analyticsRoutes from './ngo/analyticsRoutes.js';
import organizationRoutes from './ngo/organizationRoutes.js';

const router = express.Router();

// Mount route modules
router.use('/auth', authRoutes);
router.use('/requests', requestRoutes);
router.use('/volunteers', volunteerRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/organizations', organizationRoutes);

export default router;