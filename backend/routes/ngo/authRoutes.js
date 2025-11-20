import express from 'express';
import { 
  register, 
  login, 
  getProfile, 
  updateProfile, 
  updateStatus,
  logout,
  refreshToken
} from '../../controllers/ngoAuthController.js';
import { authenticateToken } from '../../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refreshToken);

// Protected routes
router.get('/profile', authenticateToken, getProfile);
router.put('/profile', authenticateToken, updateProfile);
router.put('/status', authenticateToken, updateStatus);
router.post('/logout', authenticateToken, logout);

export default router;