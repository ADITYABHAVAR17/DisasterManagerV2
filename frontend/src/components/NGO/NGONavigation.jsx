import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useNGOAuth } from '../../contexts/NGOAuthContext';

const NGONavigation = () => {
  const { logout, user, updateStatus } = useNGOAuth();
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const handleStatusChange = async (newStatus) => {
    await updateStatus(newStatus);
    setStatusDropdownOpen(false);
  };

  const handleLogout = async () => {
    await logout();
  };

  const navigationItems = [
    {
      path: '/ngo/dashboard',
      label: 'Dashboard',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
      roles: ['org_admin', 'operations_coordinator', 'field_lead', 'data_officer', 'viewer']
    },
    {
      path: '/ngo/triage',
      label: 'Triage Queue',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      ),
      roles: ['org-admin', 'operations-coordinator', 'field-lead', 'data-officer']
    },
    {
      path: '/ngo/volunteers',
      label: 'Volunteers',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      roles: ['org_admin', 'operations_coordinator', 'field_lead']
    },
    {
      path: '/ngo/map',
      label: 'Live Map',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
        </svg>
      ),
      roles: ['org_admin', 'operations_coordinator', 'field_lead', 'data_officer', 'viewer']
    },
    {
      path: '/ngo/assignments',
      label: 'Assignments',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
      roles: ['org_admin', 'operations_coordinator', 'field_lead']
    },
    {
      path: '/ngo/analytics',
      label: 'Analytics',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      roles: ['org_admin', 'operations_coordinator', 'data_officer']
    },
    {
      path: '/ngo/resources',
      label: 'Resources',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
      roles: ['org_admin', 'operations_coordinator', 'data_officer']
    },
    {
      path: '/ngo/organization',
      label: 'Organization',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
      roles: ['org_admin']
    }
  ];

  const statusOptions = [
    { value: 'available', label: 'Available', color: 'bg-green-500', textColor: 'text-green-700' },
    { value: 'en-route', label: 'En Route', color: 'bg-yellow-500', textColor: 'text-yellow-700' },
    { value: 'busy', label: 'Busy', color: 'bg-red-500', textColor: 'text-red-700' },
    { value: 'offline', label: 'Offline', color: 'bg-gray-500', textColor: 'text-gray-700' }
  ];

  const currentStatus = statusOptions.find(s => s.value === user?.currentStatus) || statusOptions[3];

  return (
    <>
      {/* Mobile Menu Backdrop */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
      
      {/* Mobile Menu Button */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-lg border border-gray-200"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
      >
        <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Sidebar */}
      <nav className={`${
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-50 w-72 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 shadow-2xl transform transition-transform duration-300 ease-in-out flex flex-col`}>
        {/* Header */}
        <div className="p-6 border-b border-slate-700/50">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mr-3 shadow-lg">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">NGO Portal</h2>
                <p className="text-xs text-slate-300">Disaster Response</p>
              </div>
            </div>
            <button
              className="lg:hidden text-slate-400 hover:text-white transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        
          {/* Status Selector */}
          <div className="relative">
            <button 
              className="w-full flex items-center justify-between p-3 bg-slate-800/50 backdrop-blur-sm rounded-xl hover:bg-slate-700/50 transition-all duration-200 border border-slate-700/30"
              onClick={() => setStatusDropdownOpen(!statusDropdownOpen)}
            >
              <div className="flex items-center">
                <div className={`w-3 h-3 ${currentStatus.color} rounded-full mr-3 animate-pulse`}></div>
                <div>
                  <span className="text-sm font-medium text-white">{currentStatus.label}</span>
                  <p className="text-xs text-slate-400">Current Status</p>
                </div>
              </div>
              <svg className={`w-4 h-4 text-slate-400 transform transition-transform duration-200 ${statusDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            {statusDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-slate-800/95 backdrop-blur-lg rounded-xl shadow-2xl border border-slate-700/50 z-20 overflow-hidden">
                {statusOptions.map((option) => (
                  <button
                    key={option.value}
                    className="w-full flex items-center p-3 hover:bg-slate-700/50 transition-all duration-200 group"
                    onClick={() => handleStatusChange(option.value)}
                  >
                    <div className={`w-3 h-3 ${option.color} rounded-full mr-3 group-hover:scale-110 transition-transform`}></div>
                    <span className="text-sm text-white font-medium group-hover:text-blue-200 transition-colors">{option.label}</span>
                  </button>
                ))}
              </div>
            )}
        </div>
      </div>

        {/* Navigation Menu */}
        <div className="flex-1 overflow-y-auto py-6 px-4">
          <div className="space-y-2">
            {navigationItems
              .map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`group flex items-center px-4 py-3.5 text-sm font-medium rounded-xl transition-all duration-300 relative overflow-hidden ${
                      isActive 
                        ? 'bg-gradient-to-r from-blue-500/90 to-purple-500/90 text-white shadow-xl shadow-blue-500/25 scale-105' 
                        : 'text-slate-300 hover:bg-slate-700/50 hover:text-white hover:scale-105'
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {/* Background Effect */}
                    {!isActive && (
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    )}
                    
                    <div className={`mr-4 z-10 transition-all duration-300 ${
                      isActive 
                        ? 'text-white transform rotate-12' 
                        : 'text-slate-400 group-hover:text-blue-400 group-hover:scale-110'
                    }`}>
                      {item.icon}
                    </div>
                    
                    <span className="z-10 font-semibold tracking-wide">{item.label}</span>
                    
                    {isActive && (
                      <div className="ml-auto z-10">
                        <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                      </div>
                    )}
                    
                    {!isActive && (
                      <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
                        <svg className="w-4 h-4 text-slate-400 group-hover:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    )}
                  </Link>
                );
              })
            }
        </div>
      </div>

        {/* Footer */}
        <div className="border-t border-slate-700/50 p-6 mt-auto">
          {/* User Profile */}
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-4 mb-4 border border-slate-700/30">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center mr-3 shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white truncate">{user?.name}</p>
                <p className="text-xs text-blue-300 truncate font-medium">
                  {user?.role?.replace(/_/g, ' ')}
                </p>
                <p className="text-xs text-slate-400 truncate">{user?.orgName}</p>
              </div>
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="space-y-2">
            <button className="w-full flex items-center justify-center px-4 py-2.5 text-sm font-medium text-slate-300 bg-slate-800/50 rounded-lg hover:bg-slate-700/50 transition-all duration-200 border border-slate-700/30">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Settings
            </button>
            
            <button 
              className="w-full flex items-center justify-center px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-red-500 to-pink-500 rounded-lg hover:from-red-600 hover:to-pink-600 transition-all duration-200 transform hover:scale-105 shadow-lg shadow-red-500/25"
              onClick={handleLogout}
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Logout
            </button>
          </div>
        </div>
      </nav>
    </>
  );
};

export default NGONavigation;