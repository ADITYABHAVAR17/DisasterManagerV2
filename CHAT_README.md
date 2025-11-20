# Real-time Chat Feature

## Overview
The disaster management system now includes a comprehensive real-time chat feature that enables volunteers, NGO representatives, and administrators to coordinate emergency response efforts effectively.

## Features

### 🔐 Role-based Authentication
- **Volunteers**: Community members who want to help
- **NGO Representatives**: Official organization representatives
- **Administrators**: System administrators with elevated privileges

### 💬 Real-time Messaging
- Instant messaging with Socket.IO
- Multiple chat rooms (General, Emergency, Volunteers, NGOs, Admins)
- Typing indicators
- Online user status
- Message reactions and editing

### 🚨 Emergency Features
- Emergency message alerts
- Priority messaging for urgent matters
- Admin notifications for critical situations

## Backend Architecture

### Models
- `ChatUser`: User management with roles and authentication
- `ChatMessage`: Message storage with reactions, editing, and emergency flags

### Controllers
- `chatAuthController`: User registration, login, profile management
- `chatController`: Message handling, reactions, editing, deletion

### Middleware
- `chatAuthMiddleware`: JWT authentication and role-based authorization

### Socket Configuration
- Real-time messaging with Socket.IO namespaces
- Authentication middleware for socket connections
- Event handling for typing, reactions, and room management

## Frontend Components

### Pages
- `ChatPage`: Main chat interface with statistics and user management

### Components
- `ChatLogin`: Registration and login form with role selection
- `ChatInterface`: Real-time messaging interface with room switching
- `ChatMessage`: Individual message component with reactions and editing
- `OnlineUsers`: Live user list grouped by role

### Services
- `chatSocket`: Socket.IO client service for real-time communication
- `chatApi`: HTTP API client for REST operations

### Context
- `ChatContext`: Global state management for chat functionality

## API Endpoints

### Authentication
- `POST /api/chat/auth/register` - User registration
- `POST /api/chat/auth/login` - User login
- `POST /api/chat/auth/logout` - User logout
- `GET /api/chat/auth/profile` - Get user profile
- `PUT /api/chat/auth/profile` - Update user profile
- `GET /api/chat/auth/online` - Get online users
- `GET /api/chat/auth/role/:role` - Get users by role

### Messages
- `POST /api/chat/messages/send` - Send message
- `GET /api/chat/messages/room/:room` - Get messages for room
- `GET /api/chat/messages/recent/:room` - Get recent messages
- `GET /api/chat/messages/emergency` - Get emergency messages
- `PUT /api/chat/messages/:id/read` - Mark message as read
- `POST /api/chat/messages/:id/reaction` - Add reaction
- `DELETE /api/chat/messages/:id/reaction` - Remove reaction
- `PUT /api/chat/messages/:id/edit` - Edit message
- `DELETE /api/chat/messages/:id` - Delete message
- `GET /api/chat/messages/stats` - Get message statistics (admin only)

## Socket.IO Events

### Client → Server
- `join_room` - Join a chat room
- `leave_room` - Leave a chat room
- `send_message` - Send a message
- `typing_start` - Start typing indicator
- `typing_stop` - Stop typing indicator
- `add_reaction` - Add reaction to message
- `edit_message` - Edit existing message
- `delete_message` - Delete message

### Server → Client
- `user_online` - User came online
- `user_offline` - User went offline
- `online_users` - List of online users
- `recent_messages` - Recent messages for room
- `room_messages` - Messages for specific room
- `new_message` - New message received
- `message_edited` - Message was edited
- `message_deleted` - Message was deleted
- `message_reaction_added` - Reaction added to message
- `user_typing` - User is typing
- `user_stop_typing` - User stopped typing
- `emergency_alert` - Emergency message alert

## Usage

1. **Access Chat**: Click "Real-time Chat" in the main navigation
2. **Register/Login**: Create account or login with existing credentials
3. **Select Role**: Choose appropriate role (volunteer, ngo, admin)
4. **Join Rooms**: Switch between different chat rooms
5. **Send Messages**: Type and send messages in real-time
6. **Emergency Alerts**: Mark urgent messages as emergency
7. **User Management**: View online users and their roles

## Security Features

- JWT-based authentication
- Role-based access control
- Input validation and sanitization
- Rate limiting on message sending
- Secure password hashing with bcryptjs

## Environment Variables

```env
JWT_SECRET=your-chat-secret-key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
SERVER_URL=http://localhost:5000
```

## Dependencies

### Backend
- `socket.io`: Real-time communication
- `jsonwebtoken`: JWT authentication
- `bcryptjs`: Password hashing
- `mongoose`: MongoDB integration

### Frontend
- `socket.io-client`: Real-time client
- `axios`: HTTP client
- `react`: UI framework
- `lucide-react`: Icons

## Troubleshooting

### Common Issues

1. **Connection Failed**
   - Check if backend server is running
   - Verify Socket.IO configuration
   - Check CORS settings

2. **Authentication Errors**
   - Verify JWT token in localStorage
   - Check token expiration
   - Ensure user is registered

3. **Messages Not Showing**
   - Check room permissions
   - Verify Socket.IO connection
   - Check browser console for errors

### Debug Mode
Enable debug logs by setting:
```javascript
localStorage.debug = 'socket.io-client:socket'
```

## Future Enhancements

- File/image sharing
- Voice/video chat integration
- Message search functionality
- Push notifications
- Mobile app support
- Message encryption
- Chat moderation tools
- Analytics dashboard