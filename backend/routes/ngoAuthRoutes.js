import express from 'express';
import {
  registerNGOUser,
  loginNGOUser,
  getNGOUserProfile,
  updateNGOUserProfile,
  updateUserLocation,
  updateUserStatus,
  changePassword,
  logoutNGOUser
} from '../controllers/ngoAuthController.js';
import { authNGOMiddleware } from '../middleware/ngoAuthMiddleware.js';

const router = express.Router();

// Public routes
router.post('/register', registerNGOUser);
router.post('/login', loginNGOUser);

// Protected routes
router.use(authNGOMiddleware); // Apply auth middleware to all routes below

router.get('/profile', getNGOUserProfile);
router.put('/profile', updateNGOUserProfile);
router.post('/location', updateUserLocation);
router.post('/status', updateUserStatus);
router.post('/change-password', changePassword);
router.post('/logout', logoutNGOUser);

export default router;