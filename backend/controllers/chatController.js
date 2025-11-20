import ChatMessage from '../models/chatMessageModel.js';
import ChatUser from '../models/chatUserModel.js';

// Send a new message
const sendMessage = async (req, res) => {
  try {
    const { content, messageType = 'text', room = 'general', isEmergency = false, attachments = [] } = req.body;
    
    if (!content || content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Message content is required'
      });
    }

    // Create new message
    const newMessage = new ChatMessage({
      sender: req.userId,
      content: content.trim(),
      messageType,
      room,
      isEmergency,
      attachments,
      priority: isEmergency ? 'urgent' : 'normal'
    });

    await newMessage.save();

    // Populate sender information
    await newMessage.populate('sender', 'username role firstName lastName organization profilePicture isOnline');

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: {
        message: newMessage
      }
    });

  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while sending message'
    });
  }
};

// Get messages for a room
const getMessages = async (req, res) => {
  try {
    const { room = 'general', limit = 50, page = 1 } = req.query;
    
    const skip = (page - 1) * limit;
    
    const messages = await ChatMessage.find({ 
      room, 
      isDeleted: false 
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('sender', 'username role firstName lastName organization profilePicture isOnline')
      .populate('mentions.user', 'username')
      .populate('reactions.user', 'username');

    // Reverse to get chronological order
    messages.reverse();

    res.status(200).json({
      success: true,
      data: {
        messages,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          hasMore: messages.length === parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching messages'
    });
  }
};

// Get recent messages (for initial load)
const getRecentMessages = async (req, res) => {
  try {
    const { room = 'general', limit = 50 } = req.query;
    
    const messages = await ChatMessage.getRecentMessages(room, parseInt(limit));
    
    // Reverse to get chronological order
    messages.reverse();

    res.status(200).json({
      success: true,
      data: {
        messages,
        count: messages.length
      }
    });

  } catch (error) {
    console.error('Get recent messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching recent messages'
    });
  }
};

// Get emergency messages
const getEmergencyMessages = async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    
    const messages = await ChatMessage.getEmergencyMessages(parseInt(limit));

    res.status(200).json({
      success: true,
      data: {
        messages,
        count: messages.length
      }
    });

  } catch (error) {
    console.error('Get emergency messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching emergency messages'
    });
  }
};

// Mark message as read
const markMessageAsRead = async (req, res) => {
  try {
    const { messageId } = req.params;
    
    const message = await ChatMessage.findById(messageId);
    
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    await message.markAsRead(req.userId);

    res.status(200).json({
      success: true,
      message: 'Message marked as read'
    });

  } catch (error) {
    console.error('Mark message as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Add reaction to message
const addReaction = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { emoji } = req.body;
    
    if (!emoji) {
      return res.status(400).json({
        success: false,
        message: 'Emoji is required'
      });
    }

    const message = await ChatMessage.findById(messageId);
    
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    await message.addReaction(req.userId, emoji);

    res.status(200).json({
      success: true,
      message: 'Reaction added successfully'
    });

  } catch (error) {
    console.error('Add reaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Remove reaction from message
const removeReaction = async (req, res) => {
  try {
    const { messageId } = req.params;
    
    const message = await ChatMessage.findById(messageId);
    
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    await message.removeReaction(req.userId);

    res.status(200).json({
      success: true,
      message: 'Reaction removed successfully'
    });

  } catch (error) {
    console.error('Remove reaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Edit message
const editMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { content } = req.body;
    
    if (!content || content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Message content is required'
      });
    }

    const message = await ChatMessage.findById(messageId);
    
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Check if user is the sender
    if (message.sender.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own messages'
      });
    }

    // Update message
    message.content = content.trim();
    message.isEdited = true;
    message.editedAt = new Date();
    
    await message.save();

    res.status(200).json({
      success: true,
      message: 'Message updated successfully',
      data: {
        message
      }
    });

  } catch (error) {
    console.error('Edit message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Delete message
const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    
    const message = await ChatMessage.findById(messageId);
    
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Check if user is the sender or admin
    const user = await ChatUser.findById(req.userId);
    if (message.sender.toString() !== req.userId.toString() && user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own messages'
      });
    }

    // Soft delete
    message.isDeleted = true;
    message.deletedAt = new Date();
    
    await message.save();

    res.status(200).json({
      success: true,
      message: 'Message deleted successfully'
    });

  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Get message statistics (for admins)
const getMessageStats = async (req, res) => {
  try {
    const user = await ChatUser.findById(req.userId);
    
    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    const stats = await ChatMessage.aggregate([
      {
        $match: { isDeleted: false }
      },
      {
        $group: {
          _id: null,
          totalMessages: { $sum: 1 },
          emergencyMessages: {
            $sum: { $cond: [{ $eq: ["$isEmergency", true] }, 1, 0] }
          },
          messagesByType: {
            $push: "$messageType"
          },
          messagesByRoom: {
            $push: "$room"
          }
        }
      }
    ]);

    const roomStats = await ChatMessage.aggregate([
      {
        $match: { isDeleted: false }
      },
      {
        $group: {
          _id: "$room",
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: stats[0] || { totalMessages: 0, emergencyMessages: 0 },
        roomStats
      }
    });

  } catch (error) {
    console.error('Get message stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

export {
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
};