import React, { useState } from 'react';
import { 
  AlertTriangle, 
  Edit3, 
  Trash2, 
  Heart, 
  Shield, 
  Users, 
  Building2,
  MoreHorizontal 
} from 'lucide-react';

const ChatMessage = ({ message, currentUser }) => {
  const [showActions, setShowActions] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);

  const isOwnMessage = currentUser?._id === message.sender._id;
  const isAdmin = currentUser?.role === 'admin';

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return 'text-purple-600 bg-purple-100';
      case 'ngo': return 'text-blue-600 bg-blue-100';
      case 'volunteer': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin': return Shield;
      case 'ngo': return Building2;
      case 'volunteer': return Heart;
      default: return Users;
    }
  };

  const formatTime = (date) => {
    const now = new Date();
    const messageDate = new Date(date);
    const diffInSeconds = Math.floor((now - messageDate) / 1000);

    if (diffInSeconds < 60) {
      return 'just now';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} hour${hours === 1 ? '' : 's'} ago`;
    } else {
      return messageDate.toLocaleDateString();
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setShowActions(false);
  };

  const handleSaveEdit = () => {
    // TODO: Implement edit message functionality
    console.log('Edit message:', message._id, editContent);
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditContent(message.content);
    setIsEditing(false);
  };

  const handleDelete = () => {
    // TODO: Implement delete message functionality
    console.log('Delete message:', message._id);
    setShowActions(false);
  };

  const RoleIcon = getRoleIcon(message.sender.role);

  return (
    <div className={`flex space-x-3 ${isOwnMessage ? 'justify-end' : ''}`}>
      {!isOwnMessage && (
        <div className="flex-shrink-0">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${getRoleColor(message.sender.role)}`}>
            {message.sender.firstName?.[0]?.toUpperCase() || message.sender.username?.[0]?.toUpperCase()}
          </div>
        </div>
      )}

      <div className={`max-w-xs lg:max-w-md ${isOwnMessage ? 'order-2' : ''}`}>
        {/* Message Header */}
        {!isOwnMessage && (
          <div className="flex items-center space-x-2 mb-1">
            <span className="text-sm font-medium text-gray-900">
              {message.sender.firstName} {message.sender.lastName}
            </span>
            <div className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getRoleColor(message.sender.role)}`}>
              <RoleIcon className="w-3 h-3 mr-1" />
              {message.sender.role}
            </div>
            {message.sender.organization && (
              <span className="text-xs text-gray-500">• {message.sender.organization}</span>
            )}
          </div>
        )}

        {/* Message Content */}
        <div className={`relative group ${isOwnMessage ? 'ml-auto' : ''}`}>
          <div
            className={`px-4 py-2 rounded-lg ${
              isOwnMessage
                ? 'bg-red-500 text-white'
                : message.isEmergency
                ? 'bg-red-50 border-l-4 border-red-500 text-red-800'
                : 'bg-gray-100 text-gray-800'
            } ${message.isDeleted ? 'opacity-50 italic' : ''}`}
          >
            {/* Emergency Indicator */}
            {message.isEmergency && !isOwnMessage && (
              <div className="flex items-center space-x-1 text-red-600 text-xs mb-1">
                <AlertTriangle className="w-3 h-3" />
                <span className="font-medium">EMERGENCY</span>
              </div>
            )}

            {/* Message Text */}
            {isEditing ? (
              <div>
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full p-2 text-sm border border-gray-300 rounded resize-none focus:outline-none focus:ring-2 focus:ring-red-500"
                  rows={2}
                />
                <div className="flex justify-end space-x-2 mt-2">
                  <button
                    onClick={handleCancelEdit}
                    className="px-2 py-1 text-xs text-gray-600 hover:text-gray-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    className="px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <div>
                {message.isDeleted ? (
                  <span className="text-gray-500 italic">This message was deleted</span>
                ) : (
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                )}
                
                {message.isEdited && !message.isDeleted && (
                  <span className={`text-xs ${isOwnMessage ? 'text-red-200' : 'text-gray-500'}`}>
                    (edited)
                  </span>
                )}
              </div>
            )}

            {/* Message Actions */}
            {!message.isDeleted && !isEditing && (isOwnMessage || isAdmin) && (
              <div className="absolute -right-2 top-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="relative">
                  <button
                    onClick={() => setShowActions(!showActions)}
                    className="p-1 bg-white border border-gray-200 rounded shadow-sm hover:bg-gray-50 transition-colors"
                  >
                    <MoreHorizontal className="w-3 h-3 text-gray-500" />
                  </button>

                  {showActions && (
                    <div className="absolute right-0 mt-1 w-32 bg-white rounded-md shadow-lg border z-20">
                      {isOwnMessage && (
                        <button
                          onClick={handleEdit}
                          className="flex items-center w-full px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          <Edit3 className="w-3 h-3 mr-2" />
                          Edit
                        </button>
                      )}
                      {(isOwnMessage || isAdmin) && (
                        <button
                          onClick={handleDelete}
                          className="flex items-center w-full px-3 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-3 h-3 mr-2" />
                          Delete
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Timestamp */}
          <div className={`mt-1 text-xs text-gray-500 ${isOwnMessage ? 'text-right' : ''}`}>
            {formatTime(message.createdAt)}
            {message.sender.isOnline && (
              <span className="ml-1">
                <span className="inline-block w-2 h-2 bg-green-400 rounded-full"></span>
              </span>
            )}
          </div>
        </div>
      </div>

      {isOwnMessage && (
        <div className="flex-shrink-0">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${getRoleColor(currentUser.role)}`}>
            {currentUser.firstName?.[0]?.toUpperCase() || currentUser.username?.[0]?.toUpperCase()}
          </div>
        </div>
      )}

      {/* Backdrop for actions dropdown */}
      {showActions && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => setShowActions(false)}
        />
      )}
    </div>
  );
};

export default ChatMessage;