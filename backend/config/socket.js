const socketIo = require('socket.io');
const { authenticateSocket } = require('../middleware/chatAuthMiddleware');
const ChatMessage = require('../models/chatMessageModel');
const ChatUser = require('../models/chatUserModel');

let io;

const initializeSocket = (server) => {
  io = socketIo(server, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true
    }
  });

  // Authentication middleware for socket connections
  io.use(authenticateSocket);

  io.on('connection', async (socket) => {
    console.log(`User ${socket.user.username} connected with socket ID: ${socket.id}`);
    
    try {
      // Join user to their role-based room
      socket.join(socket.user.role);
      socket.join('general'); // Everyone joins general room
      
      // Store socket info
      socket.user.socketId = socket.id;

      // Broadcast user online status
      socket.broadcast.emit('user_online', {
        userId: socket.userId,
        username: socket.user.username,
        role: socket.user.role,
        isOnline: true
      });

      // Send online users list to the connected user
      const onlineUsers = await ChatUser.findOnlineUsers();
      socket.emit('online_users', onlineUsers);

      // Send recent messages for general room
      const recentMessages = await ChatMessage.getRecentMessages('general', 50);
      socket.emit('recent_messages', recentMessages.reverse());

      // Handle join specific room
      socket.on('join_room', async (room) => {
        try {
          if (['general', 'emergency', 'volunteers', 'ngos', 'admins'].includes(room)) {
            socket.join(room);
            console.log(`User ${socket.user.username} joined room: ${room}`);
            
            // Send recent messages for the room
            const roomMessages = await ChatMessage.getRecentMessages(room, 30);
            socket.emit('room_messages', { room, messages: roomMessages.reverse() });
          }
        } catch (error) {
          console.error('Join room error:', error);
          socket.emit('error', { message: 'Failed to join room' });
        }
      });

      // Handle leave room
      socket.on('leave_room', (room) => {
        socket.leave(room);
        console.log(`User ${socket.user.username} left room: ${room}`);
      });

      // Handle sending messages
      socket.on('send_message', async (messageData) => {
        try {
          const { content, room = 'general', messageType = 'text', isEmergency = false } = messageData;
          
          if (!content || content.trim().length === 0) {
            socket.emit('error', { message: 'Message content is required' });
            return;
          }

          // Create new message
          const newMessage = new ChatMessage({
            sender: socket.userId,
            content: content.trim(),
            messageType,
            room,
            isEmergency,
            priority: isEmergency ? 'urgent' : 'normal'
          });

          await newMessage.save();
          await newMessage.populate('sender', 'username role firstName lastName organization profilePicture isOnline');

          // Emit to room
          io.to(room).emit('new_message', newMessage);

          // If emergency message, also emit to admins
          if (isEmergency) {
            io.to('admins').emit('emergency_alert', newMessage);
          }

          console.log(`Message sent by ${socket.user.username} to room ${room}`);

        } catch (error) {
          console.error('Send message error:', error);
          socket.emit('error', { message: 'Failed to send message' });
        }
      });

      // Handle typing indicators
      socket.on('typing_start', (data) => {
        socket.to(data.room || 'general').emit('user_typing', {
          userId: socket.userId,
          username: socket.user.username,
          room: data.room || 'general'
        });
      });

      socket.on('typing_stop', (data) => {
        socket.to(data.room || 'general').emit('user_stop_typing', {
          userId: socket.userId,
          username: socket.user.username,
          room: data.room || 'general'
        });
      });

      // Handle message reactions
      socket.on('add_reaction', async (data) => {
        try {
          const { messageId, emoji } = data;
          
          const message = await ChatMessage.findById(messageId);
          if (message) {
            await message.addReaction(socket.userId, emoji);
            io.to(message.room).emit('message_reaction_added', {
              messageId,
              userId: socket.userId,
              username: socket.user.username,
              emoji
            });
          }
        } catch (error) {
          console.error('Add reaction error:', error);
          socket.emit('error', { message: 'Failed to add reaction' });
        }
      });

      // Handle message editing
      socket.on('edit_message', async (data) => {
        try {
          const { messageId, content } = data;
          
          const message = await ChatMessage.findById(messageId);
          if (message && message.sender.toString() === socket.userId) {
            message.content = content.trim();
            message.isEdited = true;
            message.editedAt = new Date();
            await message.save();
            
            io.to(message.room).emit('message_edited', {
              messageId,
              content: message.content,
              editedAt: message.editedAt
            });
          } else {
            socket.emit('error', { message: 'Cannot edit this message' });
          }
        } catch (error) {
          console.error('Edit message error:', error);
          socket.emit('error', { message: 'Failed to edit message' });
        }
      });

      // Handle message deletion
      socket.on('delete_message', async (data) => {
        try {
          const { messageId } = data;
          
          const message = await ChatMessage.findById(messageId);
          if (message && (message.sender.toString() === socket.userId || socket.user.role === 'admin')) {
            message.isDeleted = true;
            message.deletedAt = new Date();
            await message.save();
            
            io.to(message.room).emit('message_deleted', { messageId });
          } else {
            socket.emit('error', { message: 'Cannot delete this message' });
          }
        } catch (error) {
          console.error('Delete message error:', error);
          socket.emit('error', { message: 'Failed to delete message' });
        }
      });

      // Handle disconnect
      socket.on('disconnect', async () => {
        try {
          console.log(`User ${socket.user.username} disconnected`);
          
          // Update user online status
          const user = await ChatUser.findById(socket.userId);
          if (user) {
            user.isOnline = false;
            user.lastSeen = new Date();
            await user.save();
          }

          // Broadcast user offline status
          socket.broadcast.emit('user_offline', {
            userId: socket.userId,
            username: socket.user.username,
            lastSeen: new Date()
          });

        } catch (error) {
          console.error('Disconnect error:', error);
        }
      });

    } catch (error) {
      console.error('Socket connection error:', error);
      socket.emit('error', { message: 'Connection failed' });
      socket.disconnect();
    }
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.IO not initialized');
  }
  return io;
};

// Helper function to emit to specific rooms
const emitToRoom = (room, event, data) => {
  if (io) {
    io.to(room).emit(event, data);
  }
};

// Helper function to emit to all users
const emitToAll = (event, data) => {
  if (io) {
    io.emit(event, data);
  }
};

// Helper function to emit emergency alerts
const emitEmergencyAlert = (message) => {
  if (io) {
    io.emit('emergency_alert', message);
    io.to('admins').emit('admin_emergency_alert', message);
  }
};

module.exports = {
  initializeSocket,
  getIO,
  emitToRoom,
  emitToAll,
  emitEmergencyAlert
};