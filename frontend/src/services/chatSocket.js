import io from 'socket.io-client';

class ChatSocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.listeners = new Map();
  }

  connect(token) {
    if (this.socket) {
      this.socket.disconnect();
    }

    const serverUrl = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';
    
    this.socket = io(`${serverUrl}/chat`, {
      auth: {
        token: token
      },
      transports: ['websocket', 'polling']
    });

    this.setupEventHandlers();
    return this.socket;
  }

  setupEventHandlers() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Connected to chat server');
      this.isConnected = true;
      this.emit('connection_status', { connected: true });
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from chat server');
      this.isConnected = false;
      this.emit('connection_status', { connected: false });
    });

    this.socket.on('connect_error', (error) => {
      console.error('Chat connection error:', error);
      this.emit('connection_error', error);
    });

    // Chat-specific events
    this.socket.on('user_online', (data) => {
      this.emit('user_online', data);
    });

    this.socket.on('user_offline', (data) => {
      this.emit('user_offline', data);
    });

    this.socket.on('online_users', (users) => {
      this.emit('online_users', users);
    });

    this.socket.on('recent_messages', (messages) => {
      this.emit('recent_messages', messages);
    });

    this.socket.on('room_messages', (data) => {
      this.emit('room_messages', data);
    });

    this.socket.on('new_message', (message) => {
      this.emit('new_message', message);
    });

    this.socket.on('message_edited', (data) => {
      this.emit('message_edited', data);
    });

    this.socket.on('message_deleted', (data) => {
      this.emit('message_deleted', data);
    });

    this.socket.on('message_reaction_added', (data) => {
      this.emit('message_reaction_added', data);
    });

    this.socket.on('user_typing', (data) => {
      this.emit('user_typing', data);
    });

    this.socket.on('user_stop_typing', (data) => {
      this.emit('user_stop_typing', data);
    });

    this.socket.on('emergency_alert', (message) => {
      this.emit('emergency_alert', message);
    });

    this.socket.on('error', (error) => {
      console.error('Chat socket error:', error);
      this.emit('chat_error', error);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
    this.listeners.clear();
  }

  // Event emitter methods
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => callback(data));
    }
  }

  // Chat actions
  joinRoom(room) {
    if (this.socket && this.isConnected) {
      this.socket.emit('join_room', room);
    }
  }

  leaveRoom(room) {
    if (this.socket && this.isConnected) {
      this.socket.emit('leave_room', room);
    }
  }

  sendMessage(messageData) {
    if (this.socket && this.isConnected) {
      this.socket.emit('send_message', messageData);
    }
  }

  startTyping(room = 'general') {
    if (this.socket && this.isConnected) {
      this.socket.emit('typing_start', { room });
    }
  }

  stopTyping(room = 'general') {
    if (this.socket && this.isConnected) {
      this.socket.emit('typing_stop', { room });
    }
  }

  addReaction(messageId, emoji) {
    if (this.socket && this.isConnected) {
      this.socket.emit('add_reaction', { messageId, emoji });
    }
  }

  editMessage(messageId, content) {
    if (this.socket && this.isConnected) {
      this.socket.emit('edit_message', { messageId, content });
    }
  }

  deleteMessage(messageId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('delete_message', { messageId });
    }
  }

  getConnectionStatus() {
    return {
      connected: this.isConnected,
      socket: this.socket?.connected || false
    };
  }
}

// Export a singleton instance
const chatSocketService = new ChatSocketService();
export default chatSocketService;