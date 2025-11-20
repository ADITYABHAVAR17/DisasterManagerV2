import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { NGOAuthProvider, useNGOAuth } from '../contexts/NGOAuthContext';
import NGOLogin from './NGO/NGOLogin';
import NGODashboard from './NGO/NGODashboard';
import TriageQueue from '../components/NGO/TriageQueue';
import VolunteerPool from '../components/NGO/VolunteerPool';
import NGOMap from '../components/NGO/NGOMap';
import AssignmentPanel from '../components/NGO/AssignmentPanel';
import AnalyticsDashboard from '../components/NGO/AnalyticsDashboard';
import NGONavigation from '../components/NGO/NGONavigation';

// Protected Route Component
const ProtectedRoute = ({ children, requiredRoles = [] }) => {
  const { isAuthenticated, user } = useNGOAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/ngo/login" replace />;
  }
  
  if (requiredRoles.length > 0 && !requiredRoles.includes(user?.role)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center p-8">
        <div className="max-w-md w-full bg-white rounded-xl shadow-2xl p-8 text-center border border-red-100">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-6">You don't have permission to access this page.</p>
          <p className="text-sm text-gray-500 bg-gray-50 p-3 rounded-lg">
            Required role: {requiredRoles.join(', ')}
          </p>
        </div>
      </div>
    );
  }
  
  return children;
};

// Main NGO Layout Component
const NGOLayout = ({ children }) => {
  const { isAuthenticated } = useNGOAuth();
  
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900">
        {children}
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50 flex">
      <NGONavigation />
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

// NGO Portal Component
const NGOPortal = () => {
  return (
    <NGOAuthProvider>
      <NGOLayout>
        <Routes>
          {/* Authentication Route */}
          <Route path="/login" element={<NGOLogin />} />
          
          {/* Dashboard Routes - All authenticated users can access */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <NGODashboard />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/map" 
            element={
              <ProtectedRoute>
                <NGOMap />
              </ProtectedRoute>
            } 
          />
          
          {/* Triage Queue - Operations Coordinator, Field Lead, Data Officer, Org Admin */}
          <Route 
            path="/triage" 
            element={
              <ProtectedRoute >
                <TriageQueue />
              </ProtectedRoute>
            } 
          />
          
          {/* Volunteer Management - Operations Coordinator, Field Lead, Org Admin */}
          <Route 
            path="/volunteers" 
            element={
              <ProtectedRoute >
                <VolunteerPool />
              </ProtectedRoute>
            } 
          />
          
          {/* Assignment Panel - Field volunteers and coordinators */}
          <Route 
            path="/assignments" 
            element={
              <ProtectedRoute >
                <AssignmentPanel />
              </ProtectedRoute>
            } 
          />
          
          {/* Analytics Dashboard - Data Officer, Operations Coordinator, Org Admin */}
          <Route 
            path="/analytics" 
            element={
              <ProtectedRoute >
                <AnalyticsDashboard />
              </ProtectedRoute>
            } 
          />
          
          {/* Organization Management - Only Org Admin */}
          <Route 
            path="/organization" 
            element={
              <ProtectedRoute >
                <OrganizationManagement />
              </ProtectedRoute>
            } 
          />
          
          {/* Resource Management - Operations Coordinator, Data Officer, Org Admin */}
          <Route 
            path="/resources" 
            element={
              <ProtectedRoute >
                <ResourceManagement />
              </ProtectedRoute>
            } 
          />
          
          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          
          {/* Catch all - redirect to dashboard */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </NGOLayout>
    </NGOAuthProvider>
  );
};

// Placeholder components for routes not yet implemented
const OrganizationManagement = () => (
  <div className="max-w-6xl mx-auto">
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6">
        <div className="flex items-center">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mr-4">
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Organization Management</h2>
            <p className="text-blue-100 mt-1">Manage organization settings, team members, and partnerships</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Coming Soon Features */}
          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
              Coming Soon Features
            </h3>
            <div className="space-y-4">
              {[
                { icon: "👥", title: "Organization Profile Management", desc: "Edit organization details and settings" },
                { icon: "🛡️", title: "Team Member Administration", desc: "Manage roles and permissions" },
                { icon: "🤝", title: "Partnership Management", desc: "Coordinate with other organizations" },
                { icon: "📦", title: "Inventory Tracking", desc: "Monitor equipment and supplies" },
                { icon: "🗺️", title: "Coverage Area Management", desc: "Define operational territories" }
              ].map((feature, index) => (
                <div key={index} className="flex items-start p-4 bg-gray-50 rounded-lg hover:bg-blue-50 transition-colors">
                  <span className="text-2xl mr-4">{feature.icon}</span>
                  <div>
                    <h4 className="font-semibold text-gray-900">{feature.title}</h4>
                    <p className="text-gray-600 text-sm mt-1">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Stats */}
          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
              Quick Overview
            </h3>
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-lg border border-green-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-600 font-semibold">Development Status</p>
                    <p className="text-2xl font-bold text-green-800">In Progress</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-600 font-semibold">Expected Release</p>
                    <p className="text-2xl font-bold text-blue-800">Q1 2026</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Section */}
        <div className="mt-8 p-6 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
          <h4 className="font-semibold text-purple-900 mb-3 flex items-center">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
            Need Help?
          </h4>
          <p className="text-purple-700">
            Contact our support team for assistance with organization management features.
          </p>
        </div>
      </div>
    </div>
  </div>
);

const ResourceManagement = () => (
  <div className="max-w-6xl mx-auto">
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-8 py-6">
        <div className="flex items-center">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mr-4">
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Resource Management</h2>
            <p className="text-emerald-100 mt-1">Track and manage equipment, supplies, and resource allocation</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Features Grid */}
          <div className="lg:col-span-2">
            <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <span className="w-2 h-2 bg-emerald-500 rounded-full mr-3"></span>
              Upcoming Features
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { 
                  icon: "🛠️", 
                  title: "Equipment Tracking", 
                  desc: "Real-time equipment status and location",
                  color: "from-blue-500 to-cyan-500"
                },
                { 
                  icon: "📋", 
                  title: "Supply Inventory", 
                  desc: "Automated inventory management system",
                  color: "from-purple-500 to-pink-500"
                },
                { 
                  icon: "📊", 
                  title: "Resource Allocation", 
                  desc: "Optimize resource distribution across operations",
                  color: "from-green-500 to-emerald-500"
                },
                { 
                  icon: "🔧", 
                  title: "Maintenance Scheduling", 
                  desc: "Preventive maintenance and repair tracking",
                  color: "from-orange-500 to-red-500"
                },
                { 
                  icon: "📈", 
                  title: "Usage Analytics", 
                  desc: "Resource utilization reports and insights",
                  color: "from-indigo-500 to-purple-500"
                },
                { 
                  icon: "🚀", 
                  title: "Deployment Tracking", 
                  desc: "Monitor resources in active deployments",
                  color: "from-teal-500 to-cyan-500"
                }
              ].map((feature, index) => (
                <div key={index} className="group hover:scale-105 transition-all duration-300">
                  <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 hover:shadow-lg">
                    <div className={`w-12 h-12 bg-gradient-to-br ${feature.color} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      <span className="text-2xl">{feature.icon}</span>
                    </div>
                    <h4 className="font-semibold text-gray-900 mb-2">{feature.title}</h4>
                    <p className="text-gray-600 text-sm">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-amber-50 to-yellow-50 p-6 rounded-lg border border-amber-200">
              <h4 className="font-semibold text-amber-900 mb-3 flex items-center">
                <svg className="w-5 h-5 mr-2 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Quick Info
              </h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-amber-700">Total Resources:</span>
                  <span className="font-semibold text-amber-900">Coming Soon</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-amber-700">Active Deployments:</span>
                  <span className="font-semibold text-amber-900">0</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-amber-700">Maintenance Due:</span>
                  <span className="font-semibold text-amber-900">N/A</span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-900 mb-3 flex items-center">
                <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Development Progress
              </h4>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-blue-700">Backend API</span>
                    <span className="text-blue-900">75%</span>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full" style={{width: '75%'}}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-blue-700">Frontend UI</span>
                    <span className="text-blue-900">60%</span>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full" style={{width: '60%'}}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-blue-700">Testing</span>
                    <span className="text-blue-900">30%</span>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full" style={{width: '30%'}}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default NGOPortal;