import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

// Create axios instance for chat API
const chatApi = axios.create({
  baseURL: `${API_BASE_URL}/chat`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
chatApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('chatToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token expiration
chatApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('chatToken');
      localStorage.removeItem('chatUser');
      window.location.href = '/chat/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: async (userData) => {
    const response = await chatApi.post('/auth/register', userData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await chatApi.post('/auth/login', credentials);
    return response.data;
  },

  logout: async () => {
    const response = await chatApi.post('/auth/logout');
    return response.data;
  },

  getProfile: async () => {
    const response = await chatApi.get('/auth/profile');
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await chatApi.put('/auth/profile', profileData);
    return response.data;
  },

  getOnlineUsers: async () => {
    const response = await chatApi.get('/auth/online');
    return response.data;
  },

  getUsersByRole: async (role) => {
    const response = await chatApi.get(`/auth/role/${role}`);
    return response.data;
  },
};

// Messages API
export const messagesAPI = {
  sendMessage: async (messageData) => {
    const response = await chatApi.post('/messages/send', messageData);
    return response.data;
  },

  getMessages: async (room = 'general', page = 1, limit = 50) => {
    const response = await chatApi.get(`/messages/room/${room}`, {
      params: { page, limit },
    });
    return response.data;
  },

  getRecentMessages: async (room = 'general', limit = 50) => {
    const response = await chatApi.get(`/messages/recent/${room}`, {
      params: { limit },
    });
    return response.data;
  },

  getEmergencyMessages: async (limit = 20) => {
    const response = await chatApi.get('/messages/emergency', {
      params: { limit },
    });
    return response.data;
  },

  markAsRead: async (messageId) => {
    const response = await chatApi.put(`/messages/${messageId}/read`);
    return response.data;
  },

  addReaction: async (messageId, emoji) => {
    const response = await chatApi.post(`/messages/${messageId}/reaction`, { emoji });
    return response.data;
  },

  removeReaction: async (messageId) => {
    const response = await chatApi.delete(`/messages/${messageId}/reaction`);
    return response.data;
  },

  editMessage: async (messageId, content) => {
    const response = await chatApi.put(`/messages/${messageId}/edit`, { content });
    return response.data;
  },

  deleteMessage: async (messageId) => {
    const response = await chatApi.delete(`/messages/${messageId}`);
    return response.data;
  },

  getStats: async () => {
    const response = await chatApi.get('/messages/stats');
    return response.data;
  },
};

export default chatApi;