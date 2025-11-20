import React, { createContext, useContext, useReducer, useEffect } from 'react';

const NGOAuthContext = createContext();

// Action types
const NGO_AUTH_ACTIONS = {
  LOGIN_START: 'LOGIN_START',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_ERROR: 'LOGIN_ERROR',
  LOGOUT: 'LOGOUT',
  UPDATE_PROFILE: 'UPDATE_PROFILE',
  UPDATE_STATUS: 'UPDATE_STATUS',
  UPDATE_LOCATION: 'UPDATE_LOCATION'
};

// Initial state
const initialState = {
  user: null,
  token: localStorage.getItem('ngoToken'),
  isAuthenticated: false,
  isLoading: false,
  error: null
};

// Reducer function
const ngoAuthReducer = (state, action) => {
  switch (action.type) {
    case NGO_AUTH_ACTIONS.LOGIN_START:
      return {
        ...state,
        isLoading: true,
        error: null
      };
    case NGO_AUTH_ACTIONS.LOGIN_SUCCESS:
      return {
        ...state,
        isLoading: false,
        isAuthenticated: true,
        user: action.payload.user,
        token: action.payload.token,
        error: null
      };
    case NGO_AUTH_ACTIONS.LOGIN_ERROR:
      return {
        ...state,
        isLoading: false,
        isAuthenticated: false,
        user: null,
        token: null,
        error: action.payload
      };
    case NGO_AUTH_ACTIONS.LOGOUT:
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        token: null,
        error: null
      };
    case NGO_AUTH_ACTIONS.UPDATE_PROFILE:
      return {
        ...state,
        user: { ...state.user, ...action.payload }
      };
    case NGO_AUTH_ACTIONS.UPDATE_STATUS:
      return {
        ...state,
        user: { ...state.user, currentStatus: action.payload }
      };
    case NGO_AUTH_ACTIONS.UPDATE_LOCATION:
      return {
        ...state,
        user: { ...state.user, lastLocation: action.payload }
      };
    default:
      return state;
  }
};

// NGO Auth Provider
export const NGOAuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(ngoAuthReducer, initialState);

  // Check for existing token on mount
  useEffect(() => {
    const token = localStorage.getItem('ngoToken');
    const userData = localStorage.getItem('ngoUser');
    
    if (token && userData) {
      try {
        const user = JSON.parse(userData);
        dispatch({
          type: NGO_AUTH_ACTIONS.LOGIN_SUCCESS,
          payload: { user, token }
        });
      } catch (error) {
        console.error('Error parsing stored user data:', error);
        localStorage.removeItem('ngoToken');
        localStorage.removeItem('ngoUser');
      }
    }
  }, []);

  // Login function
  const login = async (email, password) => {
    dispatch({ type: NGO_AUTH_ACTIONS.LOGIN_START });

    try {
      const response = await fetch('/api/ngo/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      // Store token and user data
      localStorage.setItem('ngoToken', data.token);
      localStorage.setItem('ngoUser', JSON.stringify(data.user));

      dispatch({
        type: NGO_AUTH_ACTIONS.LOGIN_SUCCESS,
        payload: { user: data.user, token: data.token }
      });

      return data;
    } catch (error) {
      dispatch({
        type: NGO_AUTH_ACTIONS.LOGIN_ERROR,
        payload: error.message
      });
      throw error;
    }
  };

  // Register function
  const register = async (userData) => {
    dispatch({ type: NGO_AUTH_ACTIONS.LOGIN_START });

    try {
      const response = await fetch('/api/ngo/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      // Store token and user data
      localStorage.setItem('ngoToken', data.token);
      localStorage.setItem('ngoUser', JSON.stringify(data.user));

      dispatch({
        type: NGO_AUTH_ACTIONS.LOGIN_SUCCESS,
        payload: { user: data.user, token: data.token }
      });

      return data;
    } catch (error) {
      dispatch({
        type: NGO_AUTH_ACTIONS.LOGIN_ERROR,
        payload: error.message
      });
      throw error;
    }
  };

  // Logout function
  const logout = async () => {
    try {
      if (state.token) {
        await fetch('/api/ngo/auth/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${state.token}`,
            'Content-Type': 'application/json'
          }
        });
      }
    } catch (error) {
      console.error('Logout request failed:', error);
    } finally {
      // Clear local storage and state regardless of API call success
      localStorage.removeItem('ngoToken');
      localStorage.removeItem('ngoUser');
      dispatch({ type: NGO_AUTH_ACTIONS.LOGOUT });
    }
  };

  // Update user status
  const updateStatus = async (status) => {
    try {
      const response = await fetch('/api/ngo/auth/status', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${state.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status })
      });

      if (response.ok) {
        dispatch({
          type: NGO_AUTH_ACTIONS.UPDATE_STATUS,
          payload: status
        });

        // Update localStorage
        const updatedUser = { ...state.user, currentStatus: status };
        localStorage.setItem('ngoUser', JSON.stringify(updatedUser));
      }

      return response.ok;
    } catch (error) {
      console.error('Status update failed:', error);
      return false;
    }
  };

  // Update user location
  const updateLocation = async (lat, lng) => {
    try {
      const response = await fetch('/api/ngo/auth/location', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${state.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ lat, lng })
      });

      if (response.ok) {
        const location = { lat, lng, timestamp: new Date() };
        dispatch({
          type: NGO_AUTH_ACTIONS.UPDATE_LOCATION,
          payload: location
        });

        // Update localStorage
        const updatedUser = { ...state.user, lastLocation: location };
        localStorage.setItem('ngoUser', JSON.stringify(updatedUser));
      }

      return response.ok;
    } catch (error) {
      console.error('Location update failed:', error);
      return false;
    }
  };

  // Get auth headers for API calls
  const getAuthHeaders = () => ({
    'Authorization': `Bearer ${state.token}`,
    'Content-Type': 'application/json'
  });

  const value = {
    ...state,
    login,
    register,
    logout,
    updateStatus,
    updateLocation,
    getAuthHeaders,
    hasRole: (roles) => {
      if (!state.user) return false;
      const roleArray = Array.isArray(roles) ? roles : [roles];
      return roleArray.includes(state.user.role);
    }
  };

  return (
    <NGOAuthContext.Provider value={value}>
      {children}
    </NGOAuthContext.Provider>
  );
};

// Custom hook to use NGO auth context
export const useNGOAuth = () => {
  const context = useContext(NGOAuthContext);
  if (!context) {
    throw new Error('useNGOAuth must be used within an NGOAuthProvider');
  }
  return context;
};

export default NGOAuthContext;