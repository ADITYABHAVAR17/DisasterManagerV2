import express from 'express';
import {
  registerChatUser,
  loginChatUser,
  logoutChatUser,
  getChatUserProfile,
  updateChatUserProfile,
  getOnlineUsers,
  getUsersByRole
} from '../controllers/chatAuthController.js';
import { authenticateChatUser, authorizeRoles } from '../middleware/chatAuthMiddleware.js';

const router = express.Router();

// Public routes
router.post('/register', registerChatUser);
router.post('/login', loginChatUser);

// Protected routes
router.use(authenticateChatUser); // Apply authentication to all routes below

router.post('/logout', logoutChatUser);
router.get('/profile', getChatUserProfile);
router.put('/profile', updateChatUserProfile);
router.get('/online', getOnlineUsers);
router.get('/role/:role', getUsersByRole);

export default router;