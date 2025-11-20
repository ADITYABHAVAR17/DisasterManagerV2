import React, { createContext, useContext, useEffect, useReducer, useCallback } from 'react';
import { authAPI } from '../api/realTimeChatApi';
import chatSocketService from '../services/chatSocket';

const ChatContext = createContext();

// Initial state
const initialState = {
  user: null,
  isAuthenticated: false,
  isConnected: false,
  messages: [],
  onlineUsers: [],
  currentRoom: 'general',
  typingUsers: [],
  loading: false,
  error: null,
};

// Action types
const CHAT_ACTIONS = {
  SET_USER: 'SET_USER',
  SET_AUTHENTICATED: 'SET_AUTHENTICATED',
  SET_CONNECTED: 'SET_CONNECTED',
  SET_MESSAGES: 'SET_MESSAGES',
  ADD_MESSAGE: 'ADD_MESSAGE',
  UPDATE_MESSAGE: 'UPDATE_MESSAGE',
  DELETE_MESSAGE: 'DELETE_MESSAGE',
  SET_ONLINE_USERS: 'SET_ONLINE_USERS',
  SET_CURRENT_ROOM: 'SET_CURRENT_ROOM',
  SET_TYPING_USERS: 'SET_TYPING_USERS',
  ADD_TYPING_USER: 'ADD_TYPING_USER',
  REMOVE_TYPING_USER: 'REMOVE_TYPING_USER',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
};

// Reducer function
function chatReducer(state, action) {
  switch (action.type) {
    case CHAT_ACTIONS.SET_USER:
      return { ...state, user: action.payload };
    
    case CHAT_ACTIONS.SET_AUTHENTICATED:
      return { ...state, isAuthenticated: action.payload };
    
    case CHAT_ACTIONS.SET_CONNECTED:
      return { ...state, isConnected: action.payload };
    
    case CHAT_ACTIONS.SET_MESSAGES:
      return { ...state, messages: action.payload };
    
    case CHAT_ACTIONS.ADD_MESSAGE:
      return { 
        ...state, 
        messages: [...state.messages, action.payload] 
      };
    
    case CHAT_ACTIONS.UPDATE_MESSAGE:
      return {
        ...state,
        messages: state.messages.map(msg => 
          msg._id === action.payload.messageId 
            ? { ...msg, ...action.payload.updates }
            : msg
        )
      };
    
    case CHAT_ACTIONS.DELETE_MESSAGE:
      return {
        ...state,
        messages: state.messages.filter(msg => msg._id !== action.payload)
      };
    
    case CHAT_ACTIONS.SET_ONLINE_USERS:
      return { ...state, onlineUsers: action.payload };
    
    case CHAT_ACTIONS.SET_CURRENT_ROOM:
      return { ...state, currentRoom: action.payload };
    
    case CHAT_ACTIONS.SET_TYPING_USERS:
      return { ...state, typingUsers: action.payload };
    
    case CHAT_ACTIONS.ADD_TYPING_USER:
      return {
        ...state,
        typingUsers: state.typingUsers.includes(action.payload)
          ? state.typingUsers
          : [...state.typingUsers, action.payload]
      };
    
    case CHAT_ACTIONS.REMOVE_TYPING_USER:
      return {
        ...state,
        typingUsers: state.typingUsers.filter(user => user !== action.payload)
      };
    
    case CHAT_ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload };
    
    case CHAT_ACTIONS.SET_ERROR:
      return { ...state, error: action.payload };
    
    case CHAT_ACTIONS.CLEAR_ERROR:
      return { ...state, error: null };
    
    default:
      return state;
  }
}

export const ChatProvider = ({ children }) => {
  const [state, dispatch] = useReducer(chatReducer, initialState);

  // Initialize auth state from localStorage
  useEffect(() => {
    const token = localStorage.getItem('chatToken');
    const user = localStorage.getItem('chatUser');
    
    if (token && user) {
      try {
        const parsedUser = JSON.parse(user);
        dispatch({ type: CHAT_ACTIONS.SET_USER, payload: parsedUser });
        dispatch({ type: CHAT_ACTIONS.SET_AUTHENTICATED, payload: true });
        connectSocket(token);
      } catch (error) {
        console.error('Error parsing stored user data:', error);
        localStorage.removeItem('chatToken');
        localStorage.removeItem('chatUser');
      }
    }
  }, []);

  // Socket connection
  const connectSocket = useCallback((token) => {
    try {
      chatSocketService.connect(token);
      setupSocketListeners();
    } catch (error) {
      console.error('Socket connection error:', error);
      dispatch({ type: CHAT_ACTIONS.SET_ERROR, payload: 'Failed to connect to chat' });
    }
  }, []);

  // Setup socket event listeners
  const setupSocketListeners = useCallback(() => {
    chatSocketService.on('connection_status', ({ connected }) => {
      dispatch({ type: CHAT_ACTIONS.SET_CONNECTED, payload: connected });
    });

    chatSocketService.on('online_users', (users) => {
      dispatch({ type: CHAT_ACTIONS.SET_ONLINE_USERS, payload: users });
    });

    chatSocketService.on('recent_messages', (messages) => {
      dispatch({ type: CHAT_ACTIONS.SET_MESSAGES, payload: messages });
    });

    chatSocketService.on('room_messages', ({ messages }) => {
      dispatch({ type: CHAT_ACTIONS.SET_MESSAGES, payload: messages });
    });

    chatSocketService.on('new_message', (message) => {
      dispatch({ type: CHAT_ACTIONS.ADD_MESSAGE, payload: message });
    });

    chatSocketService.on('message_edited', ({ messageId, content, editedAt }) => {
      dispatch({ 
        type: CHAT_ACTIONS.UPDATE_MESSAGE, 
        payload: { 
          messageId, 
          updates: { content, isEdited: true, editedAt } 
        } 
      });
    });

    chatSocketService.on('message_deleted', ({ messageId }) => {
      dispatch({ type: CHAT_ACTIONS.DELETE_MESSAGE, payload: messageId });
    });

    chatSocketService.on('user_typing', ({ username }) => {
      dispatch({ type: CHAT_ACTIONS.ADD_TYPING_USER, payload: username });
    });

    chatSocketService.on('user_stop_typing', ({ username }) => {
      dispatch({ type: CHAT_ACTIONS.REMOVE_TYPING_USER, payload: username });
    });

    chatSocketService.on('emergency_alert', (message) => {
      // Handle emergency alerts (could show notification)
      console.log('Emergency alert:', message);
    });

    chatSocketService.on('chat_error', (error) => {
      dispatch({ type: CHAT_ACTIONS.SET_ERROR, payload: error.message || 'Chat error occurred' });
    });
  }, []);

  // Auth functions
  const login = async (credentials) => {
    dispatch({ type: CHAT_ACTIONS.SET_LOADING, payload: true });
    dispatch({ type: CHAT_ACTIONS.CLEAR_ERROR });

    try {
      const response = await authAPI.login(credentials);
      const { user, token } = response.data;

      localStorage.setItem('chatToken', token);
      localStorage.setItem('chatUser', JSON.stringify(user));

      dispatch({ type: CHAT_ACTIONS.SET_USER, payload: user });
      dispatch({ type: CHAT_ACTIONS.SET_AUTHENTICATED, payload: true });
      
      connectSocket(token);
      
      return response;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Login failed';
      dispatch({ type: CHAT_ACTIONS.SET_ERROR, payload: errorMessage });
      throw error;
    } finally {
      dispatch({ type: CHAT_ACTIONS.SET_LOADING, payload: false });
    }
  };

  const register = async (userData) => {
    dispatch({ type: CHAT_ACTIONS.SET_LOADING, payload: true });
    dispatch({ type: CHAT_ACTIONS.CLEAR_ERROR });

    try {
      const response = await authAPI.register(userData);
      const { user, token } = response.data;

      localStorage.setItem('chatToken', token);
      localStorage.setItem('chatUser', JSON.stringify(user));

      dispatch({ type: CHAT_ACTIONS.SET_USER, payload: user });
      dispatch({ type: CHAT_ACTIONS.SET_AUTHENTICATED, payload: true });
      
      connectSocket(token);
      
      return response;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Registration failed';
      dispatch({ type: CHAT_ACTIONS.SET_ERROR, payload: errorMessage });
      throw error;
    } finally {
      dispatch({ type: CHAT_ACTIONS.SET_LOADING, payload: false });
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      localStorage.removeItem('chatToken');
      localStorage.removeItem('chatUser');
      
      chatSocketService.disconnect();
      
      dispatch({ type: CHAT_ACTIONS.SET_USER, payload: null });
      dispatch({ type: CHAT_ACTIONS.SET_AUTHENTICATED, payload: false });
      dispatch({ type: CHAT_ACTIONS.SET_CONNECTED, payload: false });
      dispatch({ type: CHAT_ACTIONS.SET_MESSAGES, payload: [] });
      dispatch({ type: CHAT_ACTIONS.SET_ONLINE_USERS, payload: [] });
    }
  };

  // Chat functions
  const sendMessage = (messageData) => {
    chatSocketService.sendMessage(messageData);
  };

  const joinRoom = (room) => {
    chatSocketService.joinRoom(room);
    dispatch({ type: CHAT_ACTIONS.SET_CURRENT_ROOM, payload: room });
    dispatch({ type: CHAT_ACTIONS.SET_MESSAGES, payload: [] }); // Clear messages when switching rooms
  };

  const startTyping = () => {
    chatSocketService.startTyping(state.currentRoom);
  };

  const stopTyping = () => {
    chatSocketService.stopTyping(state.currentRoom);
  };

  const clearError = () => {
    dispatch({ type: CHAT_ACTIONS.CLEAR_ERROR });
  };

  const value = {
    ...state,
    login,
    register,
    logout,
    sendMessage,
    joinRoom,
    startTyping,
    stopTyping,
    clearError,
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};

export default ChatContext;