import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useChat } from '../contexts/ChatContext';
import ChatLogin from '../components/ChatLogin';
import ChatInterface from '../components/ChatInterface';
import { MessageCircle, Users, Shield, AlertTriangle, Activity } from 'lucide-react';

const ChatPage = () => {
  const { isAuthenticated, user, isConnected, loading } = useChat();
  const [showLogin, setShowLogin] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      setShowLogin(true);
    } else {
      setShowLogin(false);
    }
  }, [isAuthenticated]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading chat...</p>
        </div>
      </div>
    );
  }

  if (showLogin || !isAuthenticated) {
    return <ChatLogin onLogin={() => setShowLogin(false)} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link 
                to="/" 
                className="text-sm text-gray-600 hover:text-red-600 transition-colors"
              >
                ← Back to Dashboard
              </Link>
              <div className="flex items-center space-x-2">
                <MessageCircle className="h-6 w-6 text-red-500" />
                <h1 className="text-xl font-semibold text-gray-800">
                  Emergency Response Chat
                </h1>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Connection Status */}
              <div className="flex items-center space-x-2">
                <div 
                  className={`w-2 h-2 rounded-full ${
                    isConnected ? 'bg-green-500' : 'bg-red-500'
                  }`}
                />
                <span className="text-sm text-gray-600">
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>

              {/* User Info */}
              {user && (
                <div className="flex items-center space-x-2">
                  <div 
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium ${
                      user.role === 'admin' 
                        ? 'bg-purple-500' 
                        : user.role === 'ngo' 
                        ? 'bg-blue-500' 
                        : 'bg-green-500'
                    }`}
                  >
                    {user.firstName?.[0]?.toUpperCase() || user.username?.[0]?.toUpperCase()}
                  </div>
                  <div className="text-sm">
                    <div className="font-medium text-gray-800">
                      {user.firstName} {user.lastName}
                    </div>
                    <div className="text-gray-500 capitalize">
                      {user.role}
                      {user.organization && ` • ${user.organization}`}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Info Cards */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow-sm border">
            <div className="flex items-center space-x-3">
              <Users className="h-8 w-8 text-blue-500" />
              <div>
                <div className="text-sm text-gray-500">Active Users</div>
                <div className="text-xl font-semibold text-gray-800">
                  {/* This will be populated by socket data */}
                  -
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-sm border">
            <div className="flex items-center space-x-3">
              <Shield className="h-8 w-8 text-green-500" />
              <div>
                <div className="text-sm text-gray-500">Your Role</div>
                <div className="text-xl font-semibold text-gray-800 capitalize">
                  {user?.role}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-sm border">
            <div className="flex items-center space-x-3">
              <AlertTriangle className="h-8 w-8 text-red-500" />
              <div>
                <div className="text-sm text-gray-500">Emergency Alerts</div>
                <div className="text-xl font-semibold text-gray-800">
                  0
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-sm border">
            <div className="flex items-center space-x-3">
              <Activity className="h-8 w-8 text-purple-500" />
              <div>
                <div className="text-sm text-gray-500">Status</div>
                <div className={`text-xl font-semibold ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
                  {isConnected ? 'Online' : 'Offline'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Chat Interface */}
        <div className="bg-white rounded-lg shadow-sm border">
          <ChatInterface />
        </div>
      </div>
    </div>
  );
};

export default ChatPage;