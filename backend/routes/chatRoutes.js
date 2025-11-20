import express from 'express';
import {
  sendMessage,
  getMessages,
  getRecentMessages,
  getEmergencyMessages,
  markMessageAsRead,
  addReaction,
  removeReaction,
  editMessage,
  deleteMessage,
  getMessageStats
} from '../controllers/chatController.js';
import { authenticateChatUser, authorizeRoles } from '../middleware/chatAuthMiddleware.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateChatUser);

// Message routes
router.post('/send', sendMessage);
router.get('/room/:room?', getMessages);
router.get('/recent/:room?', getRecentMessages);
router.get('/emergency', getEmergencyMessages);

// Message interaction routes
router.put('/:messageId/read', markMessageAsRead);
router.post('/:messageId/reaction', addReaction);
router.delete('/:messageId/reaction', removeReaction);
router.put('/:messageId/edit', editMessage);
router.delete('/:messageId', deleteMessage);

// Admin routes
router.get('/stats', authorizeRoles('admin'), getMessageStats);

export default router;