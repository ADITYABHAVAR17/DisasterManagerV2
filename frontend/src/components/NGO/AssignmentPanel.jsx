import React, { useState, useEffect } from 'react';
import { useNGOAuth } from '../../contexts/NGOAuthContext';

const AssignmentPanel = () => {
  const { getAuthHeaders, user, updateLocation } = useNGOAuth();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [checkInForm, setCheckInForm] = useState({
    notes: '',
    emergencyFlag: false,
    location: null
  });

  useEffect(() => {
    fetchAssignments();
    // Get current location
    getCurrentLocation();
  }, []);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/ngo/volunteers/${user.id}/assignments`, {
        headers: getAuthHeaders()
      });

      if (response.ok) {
        const data = await response.json();
        setAssignments(data.assignments);
      }
    } catch (error) {
      console.error('Error fetching assignments:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setCheckInForm(prev => ({ ...prev, location }));
          updateLocation(location.lat, location.lng);
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  };

  const respondToAssignment = async (assignmentId, response, eta = null) => {
    try {
      const requestBody = { response };
      if (eta) requestBody.eta = eta;
      if (checkInForm.notes) requestBody.notes = checkInForm.notes;

      const apiResponse = await fetch(`/api/ngo/volunteers/assignments/${assignmentId}/respond`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(requestBody)
      });

      if (apiResponse.ok) {
        fetchAssignments(); // Refresh assignments
        setSelectedAssignment(null);
      }
    } catch (error) {
      console.error('Error responding to assignment:', error);
    }
  };

  const updateAssignmentStatus = async (assignmentId, status, additionalData = {}) => {
    try {
      const requestBody = {
        status,
        location: checkInForm.location,
        notes: checkInForm.notes,
        ...additionalData
      };

      const response = await fetch(`/api/ngo/volunteers/assignments/${assignmentId}/status`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(requestBody)
      });

      if (response.ok) {
        fetchAssignments();
        setSelectedAssignment(null);
        setCheckInForm({ notes: '', emergencyFlag: false, location: checkInForm.location });
      }
    } catch (error) {
      console.error('Error updating assignment status:', error);
    }
  };

  const addCheckIn = async (assignmentId) => {
    try {
      const response = await fetch(`/api/ngo/volunteers/assignments/${assignmentId}/checkin`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          location: checkInForm.location,
          notes: checkInForm.notes || 'Regular check-in',
          emergencyFlag: checkInForm.emergencyFlag
        })
      });

      if (response.ok) {
        fetchAssignments();
        setCheckInForm({ ...checkInForm, notes: '', emergencyFlag: false });
      }
    } catch (error) {
      console.error('Error adding check-in:', error);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      assigned: '#ffc107',
      accepted: '#17a2b8',
      declined: '#6c757d',
      'en-route': '#fd7e14',
      arrived: '#28a745',
      completed: '#20c997'
    };
    return colors[status] || '#6c757d';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      immediate: '#dc3545',
      high: '#fd7e14',
      medium: '#ffc107',
      low: '#28a745'
    };
    return colors[priority] || '#6c757d';
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffMinutes = Math.floor((now - time) / (1000 * 60));
    
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
    return `${Math.floor(diffMinutes / 1440)}d ago`;
  };

  const ActiveAssignment = ({ assignment }) => (
    <div className="bg-white rounded-xl border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 p-6 mb-4">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-xl font-bold text-gray-900">#{assignment.requestId?.requestId}</h4>
        <span 
          className="px-4 py-2 text-white text-sm font-bold rounded-full capitalize"
          style={{ backgroundColor: getStatusColor(assignment.status) }}
        >
          {assignment.status}
        </span>
      </div>
      
      <div className="space-y-4">
        <div className="bg-gray-50 rounded-xl p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-semibold text-gray-600">Type:</span>
              <span className="ml-2 capitalize">{assignment.requestId?.type}</span>
            </div>
            <div>
              <span className="font-semibold text-gray-600">Priority:</span>
              <span 
                className="ml-2 px-2 py-1 rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: getPriorityColor(assignment.requestId?.priority) }}
              >
                {assignment.requestId?.priority}
              </span>
            </div>
            <div className="md:col-span-2">
              <span className="font-semibold text-gray-600">Location:</span>
              <span className="ml-2">{assignment.requestId?.location?.address || 'Address not available'}</span>
            </div>
            <div className="md:col-span-2">
              <span className="font-semibold text-gray-600">Description:</span>
              <p className="mt-1 text-gray-700">{assignment.requestId?.description}</p>
            </div>
          </div>
        </div>
        
        {assignment.instructions && (
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
            <h5 className="font-bold text-blue-900 mb-2 flex items-center">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Instructions
            </h5>
            <p className="text-blue-800 text-sm">{assignment.instructions}</p>
          </div>
        )}

        {assignment.equipmentAssigned && assignment.equipmentAssigned.length > 0 && (
          <div className="bg-green-50 rounded-xl p-4 border border-green-200">
            <h5 className="font-bold text-green-900 mb-2 flex items-center">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              Assigned Equipment
            </h5>
            <ul className="space-y-1">
              {assignment.equipmentAssigned.map((item, index) => (
                <li key={index} className="text-green-800 text-sm">
                  • {item.name} x{item.quantity}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mt-6">
        {assignment.status === 'assigned' && (
          <>
            <button 
              className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-lg shadow-lg hover:from-green-700 hover:to-emerald-700 transform hover:scale-105 transition-all duration-200"
              onClick={() => respondToAssignment(assignment._id, 'accepted')}
            >
              ✅ Accept
            </button>
            <button 
              className="px-4 py-2 bg-gradient-to-r from-gray-600 to-gray-700 text-white font-semibold rounded-lg shadow-lg hover:from-gray-700 hover:to-gray-800 transform hover:scale-105 transition-all duration-200"
              onClick={() => respondToAssignment(assignment._id, 'declined')}
            >
              ❌ Decline
            </button>
          </>
        )}
        
        {assignment.status === 'accepted' && (
          <button 
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg shadow-lg hover:from-blue-700 hover:to-indigo-700 transform hover:scale-105 transition-all duration-200"
            onClick={() => updateAssignmentStatus(assignment._id, 'en-route')}
          >
            🚗 En Route
          </button>
        )}
        
        {assignment.status === 'en-route' && (
          <button 
            className="px-4 py-2 bg-gradient-to-r from-orange-600 to-red-600 text-white font-semibold rounded-lg shadow-lg hover:from-orange-700 hover:to-red-700 transform hover:scale-105 transition-all duration-200"
            onClick={() => updateAssignmentStatus(assignment._id, 'arrived')}
          >
            📍 Arrived
          </button>
        )}
        
        {assignment.status === 'arrived' && (
          <button 
            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg shadow-lg hover:from-purple-700 hover:to-pink-700 transform hover:scale-105 transition-all duration-200"
            onClick={() => setSelectedAssignment(assignment)}
          >
            ✅ Mark Complete
          </button>
        )}
        
        <button 
          className="px-4 py-2 border border-blue-300 text-blue-700 font-semibold rounded-lg hover:bg-blue-50 transform hover:scale-105 transition-all duration-200"
          onClick={() => addCheckIn(assignment._id)}
        >
          📞 Check In
        </button>
        
        <button 
          className="px-4 py-2 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transform hover:scale-105 transition-all duration-200"
          onClick={() => setSelectedAssignment(assignment)}
        >
          👁️ Details
        </button>
      </div>

      {assignment.checkIns && assignment.checkIns.length > 0 && (
        <div className="mt-6 bg-gray-50 rounded-xl p-4">
          <h5 className="font-bold text-gray-900 mb-3 flex items-center">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Recent Check-ins
          </h5>
          <div className="space-y-2">
            {assignment.checkIns.slice(-2).map((checkin, index) => (
              <div key={index} className="flex items-center justify-between bg-white p-3 rounded-lg">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-700">{checkin.notes}</span>
                  {checkin.emergencyFlag && <span className="text-red-500">🚨</span>}
                </div>
                <span className="text-xs text-gray-500">{formatTimeAgo(checkin.timestamp)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      {/* Header Section */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 mb-6 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">📋 My Assignments</h2>
            <p className="text-gray-600">Track and manage your active field assignments</p>
          </div>
          
          <div className="flex gap-3">
            <button 
              onClick={fetchAssignments} 
              className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg shadow-lg hover:from-blue-700 hover:to-indigo-700 transform hover:scale-105 transition-all duration-200"
            >
              🔄 Refresh
            </button>
            <button 
              onClick={getCurrentLocation} 
              className="px-6 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-lg shadow-lg hover:from-green-700 hover:to-emerald-700 transform hover:scale-105 transition-all duration-200"
            >
              📍 Update Location
            </button>
          </div>
        </div>
      </div>

      {/* Quick Check-in Form */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 mb-6 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          Quick Check-in
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Check-in Notes</label>
            <textarea
              placeholder="Enter your status update..."
              value={checkInForm.notes}
              onChange={(e) => setCheckInForm({ ...checkInForm, notes: e.target.value })}
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>
          
          <div className="flex items-center justify-between">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={checkInForm.emergencyFlag}
                onChange={(e) => setCheckInForm({ ...checkInForm, emergencyFlag: e.target.checked })}
                className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
              />
              <span className="text-sm font-medium text-gray-700 flex items-center">
                🚨 Emergency situation
              </span>
            </label>
            
            {checkInForm.location && (
              <div className="text-sm text-gray-600 flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                </svg>
                {checkInForm.location.lat.toFixed(6)}, {checkInForm.location.lng.toFixed(6)}
              </div>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Loading assignments...</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Active Assignments */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Active Assignments ({assignments.filter(a => ['assigned', 'accepted', 'en-route', 'arrived'].includes(a.status)).length})
            </h3>
            
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {assignments
                .filter(a => ['assigned', 'accepted', 'en-route', 'arrived'].includes(a.status))
                .map(assignment => (
                  <ActiveAssignment key={assignment._id} assignment={assignment} />
                ))}
              
              {assignments.filter(a => ['assigned', 'accepted', 'en-route', 'arrived'].includes(a.status)).length === 0 && (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <p className="text-gray-500 font-medium">No active assignments</p>
                  <p className="text-gray-400 text-sm">New assignments will appear here</p>
                </div>
              )}
            </div>
          </div>

          {/* Completed Assignments */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Recent Completed
            </h3>
            
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {assignments
                .filter(a => a.status === 'completed')
                .slice(0, 5)
                .map(assignment => (
                  <div key={assignment._id} className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-bold text-gray-900">#{assignment.requestId?.requestId}</h4>
                      <span className="px-3 py-1 bg-green-500 text-white text-sm font-bold rounded-full">
                        ✅ Completed
                      </span>
                    </div>
                    <p className="text-gray-700 text-sm mb-2">
                      {assignment.requestId?.type} - {assignment.requestId?.priority}
                    </p>
                    <p className="text-gray-600 text-xs">
                      Completed: {formatTimeAgo(assignment.completion?.completedAt)}
                    </p>
                  </div>
                ))}
              
              {assignments.filter(a => a.status === 'completed').length === 0 && (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="text-gray-500 font-medium">No completed assignments</p>
                  <p className="text-gray-400 text-sm">Completed assignments will appear here</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Assignment Detail Modal */}
      {selectedAssignment && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setSelectedAssignment(null)}></div>
            
            <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold text-white">Assignment Details</h3>
                  <button 
                    className="text-white hover:text-gray-200 text-2xl font-bold"
                    onClick={() => setSelectedAssignment(null)}
                  >
                    ×
                  </button>
                </div>
              </div>
              
              <div className="p-6">
                <div className="space-y-6">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <h4 className="text-lg font-bold text-gray-900 mb-3">
                      Request: #{selectedAssignment.requestId?.requestId}
                    </h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div><span className="font-semibold">Type:</span> {selectedAssignment.requestId?.type}</div>
                      <div><span className="font-semibold">Priority:</span> {selectedAssignment.requestId?.priority}</div>
                      <div className="col-span-2"><span className="font-semibold">Description:</span> {selectedAssignment.requestId?.description}</div>
                      <div className="col-span-2"><span className="font-semibold">Location:</span> {selectedAssignment.requestId?.location?.address}</div>
                    </div>
                  </div>
                  
                  {selectedAssignment.status === 'arrived' && (
                    <div className="bg-green-50 rounded-xl p-6 border border-green-200">
                      <h4 className="text-lg font-bold text-green-900 mb-4">Mark as Completed</h4>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Final Notes:</label>
                        <textarea
                          value={checkInForm.notes}
                          onChange={(e) => setCheckInForm({ ...checkInForm, notes: e.target.value })}
                          placeholder="Describe the outcome and any follow-up needed..."
                          rows={4}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                        />
                      </div>
                      <div className="mt-4">
                        <button 
                          className="w-full px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold rounded-lg shadow-lg hover:from-green-700 hover:to-emerald-700 transform hover:scale-105 transition-all duration-200"
                          onClick={() => updateAssignmentStatus(selectedAssignment._id, 'completed', {
                            notes: checkInForm.notes
                          })}
                        >
                          ✅ Mark Complete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignmentPanel;