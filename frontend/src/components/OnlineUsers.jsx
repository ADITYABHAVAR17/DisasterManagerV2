import React from 'react';
import { Users, Shield, Building2, Heart, Circle } from 'lucide-react';

const OnlineUsers = ({ users = [], currentUser }) => {
  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin': return Shield;
      case 'ngo': return Building2;
      case 'volunteer': return Heart;
      default: return Users;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return 'text-purple-600 bg-purple-100';
      case 'ngo': return 'text-blue-600 bg-blue-100';
      case 'volunteer': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  // Group users by role
  const groupedUsers = users.reduce((acc, user) => {
    const role = user.role || 'volunteer';
    if (!acc[role]) {
      acc[role] = [];
    }
    acc[role].push(user);
    return acc;
  }, {});

  const roleOrder = ['admin', 'ngo', 'volunteer'];
  const roleTitles = {
    admin: 'Administrators',
    ngo: 'NGO Representatives',
    volunteer: 'Volunteers'
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-3 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <Users className="h-4 w-4 text-gray-500" />
          <h3 className="text-sm font-medium text-gray-800">
            Online ({users.length})
          </h3>
        </div>
      </div>

      <div className="p-3 space-y-4">
        {roleOrder.map(role => {
          const roleUsers = groupedUsers[role] || [];
          if (roleUsers.length === 0) return null;

          const RoleIcon = getRoleIcon(role);

          return (
            <div key={role}>
              <div className="flex items-center space-x-2 mb-2">
                <RoleIcon className={`h-3 w-3 ${getRoleColor(role).split(' ')[0]}`} />
                <h4 className="text-xs font-medium text-gray-600 uppercase tracking-wider">
                  {roleTitles[role]} ({roleUsers.length})
                </h4>
              </div>

              <div className="space-y-1">
                {roleUsers.map(user => (
                  <div 
                    key={user._id} 
                    className={`flex items-center space-x-2 p-2 rounded-lg transition-colors ${
                      currentUser?._id === user._id 
                        ? 'bg-red-50 border border-red-200' 
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="relative">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${getRoleColor(user.role)}`}>
                        {user.firstName?.[0]?.toUpperCase() || user.username?.[0]?.toUpperCase()}
                      </div>
                      {user.isOnline && (
                        <div className="absolute -bottom-0.5 -right-0.5">
                          <div className="w-3 h-3 bg-green-400 border-2 border-white rounded-full"></div>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-1">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {user.firstName} {user.lastName}
                        </p>
                        {currentUser?._id === user._id && (
                          <span className="text-xs text-red-600 font-medium">(You)</span>
                        )}
                      </div>
                      <div className="flex items-center space-x-1">
                        <p className="text-xs text-gray-500 truncate">
                          @{user.username}
                        </p>
                        {user.organization && (
                          <>
                            <Circle className="w-1 h-1 text-gray-400 fill-current" />
                            <p className="text-xs text-gray-500 truncate">
                              {user.organization}
                            </p>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end">
                      <div 
                        className={`w-2 h-2 rounded-full ${
                          user.isOnline ? 'bg-green-400' : 'bg-gray-300'
                        }`}
                        title={user.isOnline ? 'Online' : 'Offline'}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {users.length === 0 && (
          <div className="text-center py-8">
            <Users className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-500">No users online</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OnlineUsers;