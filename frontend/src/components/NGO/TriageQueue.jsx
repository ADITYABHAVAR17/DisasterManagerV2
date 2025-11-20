import React, { useState, useEffect } from 'react';
import { useNGOAuth } from '../../contexts/NGOAuthContext';

const TriageQueue = () => {
  const { getAuthHeaders } = useNGOAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    type: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [triageForm, setTriageForm] = useState({
    priority: '',
    urgency: '',
    tags: '',
    validationNotes: ''
  });

  useEffect(() => {
    fetchRequests();
  }, [filters]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams(filters).toString();
      const response = await fetch(`/api/ngo/requests/triage?${queryParams}`, {
        headers: getAuthHeaders()
      });

      if (response.ok) {
        const data = await response.json();
        setRequests(data.requests);
      }
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTriageSubmit = async (requestId) => {
    try {
      const response = await fetch(`/api/ngo/requests/${requestId}/triage`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          ...triageForm,
          tags: triageForm.tags.split(',').map(tag => tag.trim()).filter(Boolean)
        })
      });

      if (response.ok) {
        fetchRequests(); // Refresh the list
        setSelectedRequest(null);
        setTriageForm({ priority: '', urgency: '', tags: '', validationNotes: '' });
      }
    } catch (error) {
      console.error('Error triaging request:', error);
    }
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

  const getUrgencyBadge = (urgency) => {
    const badges = {
      'life-threatening': '🚨',
      urgent: '⚡',
      standard: '⏱️',
      routine: '📝'
    };
    return badges[urgency] || '📝';
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffMinutes = Math.floor((now - time) / (1000 * 60));
    
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
    return `${Math.floor(diffMinutes / 1440)}d ago`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      {/* Header Section */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 mb-6 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">🚨 Triage Queue</h2>
            <p className="text-gray-600">Prioritize and validate incoming emergency requests</p>
          </div>
          
          {/* Filters */}
          <div className="flex flex-wrap gap-3">
            <select 
              value={filters.status} 
              onChange={(e) => setFilters({...filters, status: e.target.value})}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium"
            >
              <option value="">All Status</option>
              <option value="new">New</option>
              <option value="triaged">Triaged</option>
              <option value="assigned">Assigned</option>
            </select>
            
            <select 
              value={filters.priority} 
              onChange={(e) => setFilters({...filters, priority: e.target.value})}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium"
            >
              <option value="">All Priorities</option>
              <option value="immediate">Immediate</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            
            <select 
              value={filters.type} 
              onChange={(e) => setFilters({...filters, type: e.target.value})}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium"
            >
              <option value="">All Types</option>
              <option value="medical">Medical</option>
              <option value="rescue">Rescue</option>
              <option value="food">Food</option>
              <option value="shelter">Shelter</option>
              <option value="water">Water</option>
            </select>
            
            <select 
              value={filters.sortBy} 
              onChange={(e) => setFilters({...filters, sortBy: e.target.value})}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium"
            >
              <option value="createdAt">Created Date</option>
              <option value="priority">Priority</option>
              <option value="urgency">Urgency</option>
            </select>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
        {loading ? (
          <div className="col-span-full flex items-center justify-center">
            <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
              <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600 font-medium">Loading requests...</p>
            </div>
          </div>
        ) : (
          <>
            {/* Requests List */}
            <div className="lg:col-span-2 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100">
                <h3 className="text-xl font-bold text-gray-900">Emergency Requests ({requests.length})</h3>
              </div>
              <div className="overflow-y-auto max-h-[calc(100vh-300px)]">
                <div className="space-y-1 p-6">
                  {requests.map(request => (
                    <div 
                      key={request._id} 
                      className={`group cursor-pointer rounded-xl border-2 transition-all duration-300 hover:shadow-lg ${
                        selectedRequest?._id === request._id 
                          ? 'border-blue-500 bg-blue-50 shadow-lg' 
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedRequest(request)}
                    >
                      <div className="p-5">
                        {/* Request Header */}
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm font-mono font-semibold rounded-lg">
                              #{request.requestId}
                            </span>
                            <span className="text-sm text-gray-500 font-medium">
                              {formatTimeAgo(request.createdAt)}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-lg">{getUrgencyBadge(request.urgency)}</span>
                            <span 
                              className="px-3 py-1 text-white text-sm font-bold rounded-full capitalize"
                              style={{ backgroundColor: getPriorityColor(request.priority) }}
                            >
                              {request.priority}
                            </span>
                          </div>
                        </div>
                        
                        {/* Request Info */}
                        <div className="mb-3">
                          <div className="flex items-center space-x-3 mb-2">
                            <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-semibold rounded-lg capitalize">
                              {request.type}
                            </span>
                            {request.affectedCount > 1 && (
                              <span className="px-3 py-1 bg-orange-100 text-orange-800 text-sm font-semibold rounded-lg">
                                {request.affectedCount} affected
                              </span>
                            )}
                          </div>
                          <div className="text-gray-800 font-semibold mb-1">{request.reporter.name}</div>
                          <div className="text-sm text-gray-600 flex items-center">
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            {request.location.address || `${request.location.lat}, ${request.location.lng}`}
                          </div>
                        </div>
                        
                        {/* Request Description */}
                        <div className="text-gray-700 text-sm leading-relaxed mb-3">
                          {request.description.substring(0, 120)}...
                        </div>
                        
                        {/* Request Status */}
                        <div className="flex items-center justify-between">
                          <span className={`px-3 py-1 text-sm font-semibold rounded-full ${
                            request.status === 'new' ? 'bg-green-100 text-green-800' :
                            request.status === 'triaged' ? 'bg-yellow-100 text-yellow-800' :
                            request.status === 'assigned' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {request.status}
                          </span>
                          <div className="text-sm text-gray-500">
                            📞 {request.reporter.phone}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Triage Panel */}
            {selectedRequest ? (
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                  <h3 className="text-xl font-bold mb-1">Triage Request #{selectedRequest.requestId}</h3>
                  <p className="text-blue-100">Complete assessment and prioritization</p>
                </div>
                
                <div className="overflow-y-auto max-h-[calc(100vh-300px)]">
                  <div className="p-6 space-y-6">
                    {/* Request Details */}
                    <div className="space-y-4">
                      <div className="bg-gray-50 rounded-xl p-4">
                        <h4 className="font-bold text-gray-900 mb-3 flex items-center">
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          Reporter Information
                        </h4>
                        <div className="space-y-2 text-sm">
                          <p><span className="font-semibold">Name:</span> {selectedRequest.reporter.name}</p>
                          <p><span className="font-semibold">Phone:</span> {selectedRequest.reporter.phone}</p>
                          {selectedRequest.reporter.email && (
                            <p><span className="font-semibold">Email:</span> {selectedRequest.reporter.email}</p>
                          )}
                        </div>
                      </div>
                      
                      <div className="bg-red-50 rounded-xl p-4">
                        <h4 className="font-bold text-gray-900 mb-3 flex items-center">
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                          </svg>
                          Incident Details
                        </h4>
                        <div className="space-y-2 text-sm">
                          <p><span className="font-semibold">Type:</span> {selectedRequest.type}</p>
                          <p><span className="font-semibold">Priority:</span> {selectedRequest.priority}</p>
                          <p><span className="font-semibold">Urgency:</span> {selectedRequest.urgency}</p>
                          <p><span className="font-semibold">Affected:</span> {selectedRequest.affectedCount} people</p>
                          <p><span className="font-semibold">Description:</span> {selectedRequest.description}</p>
                        </div>
                      </div>
                      
                      <div className="bg-blue-50 rounded-xl p-4">
                        <h4 className="font-bold text-gray-900 mb-3 flex items-center">
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          </svg>
                          Location
                        </h4>
                        <div className="space-y-2 text-sm">
                          <p><span className="font-semibold">Address:</span> {selectedRequest.location.address}</p>
                          <p><span className="font-semibold">Coordinates:</span> {selectedRequest.location.lat}, {selectedRequest.location.lng}</p>
                        </div>
                      </div>
                    </div>

                    {/* Triage Form */}
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
                      <h4 className="font-bold text-gray-900 mb-4 flex items-center">
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Triage Assessment
                      </h4>
                      
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Priority Level</label>
                          <select 
                            value={triageForm.priority} 
                            onChange={(e) => setTriageForm({...triageForm, priority: e.target.value})}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium"
                          >
                            <option value="">Select Priority</option>
                            <option value="immediate">🔴 Immediate</option>
                            <option value="high">🟠 High</option>
                            <option value="medium">🟡 Medium</option>
                            <option value="low">🟢 Low</option>
                          </select>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Urgency Level</label>
                          <select 
                            value={triageForm.urgency} 
                            onChange={(e) => setTriageForm({...triageForm, urgency: e.target.value})}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium"
                          >
                            <option value="">Select Urgency</option>
                            <option value="life-threatening">🚨 Life Threatening</option>
                            <option value="urgent">⚡ Urgent</option>
                            <option value="standard">⏱️ Standard</option>
                            <option value="routine">📝 Routine</option>
                          </select>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Tags</label>
                          <input 
                            type="text"
                            value={triageForm.tags}
                            onChange={(e) => setTriageForm({...triageForm, tags: e.target.value})}
                            placeholder="elderly, medical, transport-needed"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Validation Notes</label>
                          <textarea 
                            value={triageForm.validationNotes}
                            onChange={(e) => setTriageForm({...triageForm, validationNotes: e.target.value})}
                            placeholder="Additional notes about the request validation..."
                            rows={4}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                          />
                        </div>
                        
                        {/* Action Buttons */}
                        <div className="flex space-x-3 pt-4">
                          <button 
                            className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:from-green-700 hover:to-emerald-700 transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            onClick={() => handleTriageSubmit(selectedRequest._id)}
                            disabled={!triageForm.priority || !triageForm.urgency}
                          >
                            ✅ Complete Triage
                          </button>
                          <button 
                            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transform hover:scale-105 transition-all duration-200"
                            onClick={() => setSelectedRequest(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 flex items-center justify-center">
                <div className="text-center p-8">
                  <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Select a Request</h3>
                  <p className="text-gray-600">Choose a request from the list to start the triage process</p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default TriageQueue;