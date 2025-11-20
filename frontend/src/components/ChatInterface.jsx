import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../contexts/ChatContext';
import { 
  Send, 
  Smile, 
  Paperclip, 
  AlertTriangle, 
  Users,
  Hash,
  Shield,
  Heart,
  Megaphone,
  Settings,
  LogOut
} from 'lucide-react';
import ChatMessage from './ChatMessage';
import OnlineUsers from './OnlineUsers';

const ChatInterface = () => {
  const {
    messages,
    currentRoom,
    onlineUsers,
    typingUsers,
    user,
    sendMessage,
    joinRoom,
    startTyping,
    stopTyping,
    logout
  } = useChat();

  const [messageInput, setMessageInput] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [showRoomList, setShowRoomList] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Available rooms
  const rooms = [
    { id: 'general', name: 'General', icon: Hash, description: 'Main discussion room' },
    { id: 'emergency', name: 'Emergency', icon: AlertTriangle, description: 'Urgent matters only', color: 'text-red-500' },
    { id: 'volunteers', name: 'Volunteers', icon: Heart, description: 'Volunteer coordination' },
    { id: 'ngos', name: 'NGOs', icon: Megaphone, description: 'NGO collaboration' },
    { id: 'admins', name: 'Admins', icon: Shield, description: 'Admin discussions', restricted: true }
  ];

  // Filter rooms based on user role
  const availableRooms = rooms.filter(room => {
    if (room.restricted) {
      return user?.role === 'admin';
    }
    return true;
  });

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle typing indicators
  useEffect(() => {
    if (isTyping) {
      startTyping();
    }
    
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        stopTyping();
      }
    };
  }, [isTyping, startTyping, stopTyping]);

  const handleInputChange = (e) => {
    setMessageInput(e.target.value);
    
    if (!isTyping) {
      setIsTyping(true);
    }

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      stopTyping();
    }, 1000);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    
    if (!messageInput.trim()) return;

    const isEmergency = messageInput.toLowerCase().includes('emergency') || 
                       messageInput.toLowerCase().includes('urgent') ||
                       currentRoom === 'emergency';

    const messageData = {
      content: messageInput,
      room: currentRoom,
      messageType: 'text',
      isEmergency
    };

    sendMessage(messageData);
    setMessageInput('');
    setIsTyping(false);
    
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      stopTyping();
    }

    inputRef.current?.focus();
  };

  const handleRoomChange = (roomId) => {
    joinRoom(roomId);
    setShowRoomList(false);
  };

  const getCurrentRoom = () => {
    return rooms.find(room => room.id === currentRoom) || rooms[0];
  };

  const currentRoomInfo = getCurrentRoom();

  return (
    <div className="flex h-96 lg:h-[600px]">
      {/* Sidebar */}
      <div className="w-80 border-r border-gray-200 flex flex-col">
        {/* Room Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <currentRoomInfo.icon className={`h-5 w-5 ${currentRoomInfo.color || 'text-gray-500'}`} />
              <div>
                <h3 className="font-medium text-gray-800">{currentRoomInfo.name}</h3>
                <p className="text-xs text-gray-500">{currentRoomInfo.description}</p>
              </div>
            </div>
            <div className="relative">
              <button
                onClick={() => setShowRoomList(!showRoomList)}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <Settings className="h-4 w-4" />
              </button>

              {/* Room List Dropdown */}
              {showRoomList && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border z-20">
                  <div className="p-2">
                    <div className="text-xs text-gray-500 font-medium mb-2 px-2">ROOMS</div>
                    {availableRooms.map((room) => (
                      <button
                        key={room.id}
                        onClick={() => handleRoomChange(room.id)}
                        className={`w-full flex items-center space-x-2 px-2 py-2 rounded text-sm transition-colors ${
                          currentRoom === room.id
                            ? 'bg-red-50 text-red-600'
                            : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <room.icon className={`h-4 w-4 ${room.color || 'text-gray-400'}`} />
                        <span>{room.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Online Users */}
        <div className="flex-1 overflow-hidden">
          <OnlineUsers users={onlineUsers} currentUser={user} />
        </div>

        {/* User Actions */}
        <div className="p-3 border-t border-gray-200">
          <button
            onClick={logout}
            className="flex items-center space-x-2 text-sm text-gray-600 hover:text-red-600 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>Leave Chat</span>
          </button>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-gray-400 mb-2">
                <Hash className="h-12 w-12 mx-auto mb-3" />
              </div>
              <h3 className="text-lg font-medium text-gray-600 mb-2">
                Welcome to #{currentRoomInfo.name}
              </h3>
              <p className="text-sm text-gray-500">
                {currentRoomInfo.description}. Start the conversation!
              </p>
            </div>
          ) : (
            messages.map((message) => (
              <ChatMessage 
                key={message._id} 
                message={message} 
                currentUser={user} 
              />
            ))
          )}

          {/* Typing Indicators */}
          {typingUsers.length > 0 && (
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
              <span>
                {typingUsers.length === 1 
                  ? `${typingUsers[0]} is typing...`
                  : `${typingUsers.length} people are typing...`
                }
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <div className="border-t border-gray-200 p-4">
          <form onSubmit={handleSendMessage} className="flex items-end space-x-2">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={messageInput}
                onChange={handleInputChange}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage(e);
                  }
                }}
                placeholder={`Message #${currentRoomInfo.name.toLowerCase()}...`}
                className="w-full px-4 py-3 pr-20 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                rows={1}
                style={{ minHeight: '44px', maxHeight: '120px' }}
              />
              
              {/* Input Actions */}
              <div className="absolute right-2 bottom-2 flex items-center space-x-1">
                <button
                  type="button"
                  onClick={() => setShowEmoji(!showEmoji)}
                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <Smile className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <Paperclip className="h-4 w-4" />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={!messageInput.trim()}
              className="px-4 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

          {/* Emergency Notice */}
          {currentRoom === 'emergency' && (
            <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-600">
              <AlertTriangle className="h-3 w-3 inline mr-1" />
              Emergency room - urgent matters only
            </div>
          )}
        </div>
      </div>

      {/* Backdrop for dropdowns */}
      {(showRoomList || showEmoji) && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => {
            setShowRoomList(false);
            setShowEmoji(false);
          }}
        />
      )}
    </div>
  );
};

export default ChatInterface;