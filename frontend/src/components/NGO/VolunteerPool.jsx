import React, { useState, useEffect } from 'react';
import { useNGOAuth } from '../../contexts/NGOAuthContext';

const VolunteerPool = () => {
  const { getAuthHeaders, hasRole } = useNGOAuth();
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    role: '',
    skill: '',
    available: false
  });
  const [selectedVolunteer, setSelectedVolunteer] = useState(null);
  const [nearbySearch, setNearbySearch] = useState({
    lat: '',
    lng: '',
    radius: '10',
    skills: ''
  });
  const [nearbyResults, setNearbyResults] = useState([]);

  useEffect(() => {
    fetchVolunteers();
  }, [filters]);

  const fetchVolunteers = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams({
        ...filters,
        available: filters.available.toString()
      }).toString();
      
      const response = await fetch(`/api/ngo/volunteers?${queryParams}`, {
        headers: getAuthHeaders()
      });

      if (response.ok) {
        const data = await response.json();
        setVolunteers(data.volunteers);
      }
    } catch (error) {
      console.error('Error fetching volunteers:', error);
    } finally {
      setLoading(false);
    }
  };

  const searchNearbyVolunteers = async () => {
    if (!nearbySearch.lat || !nearbySearch.lng) {
      alert('Please enter coordinates for nearby search');
      return;
    }

    try {
      const queryParams = new URLSearchParams({
        lat: nearbySearch.lat,
        lng: nearbySearch.lng,
        radius: nearbySearch.radius,
        skills: nearbySearch.skills
      }).toString();

      const response = await fetch(`/api/ngo/volunteers/nearby?${queryParams}`, {
        headers: getAuthHeaders()
      });

      if (response.ok) {
        const data = await response.json();
        setNearbyResults(data.volunteers);
      }
    } catch (error) {
      console.error('Error searching nearby volunteers:', error);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      available: '#28a745',
      'en-route': '#ffc107',
      busy: '#dc3545',
      offline: '#6c757d'
    };
    return colors[status] || '#6c757d';
  };

  const getStatusIcon = (status) => {
    const icons = {
      available: '🟢',
      'en-route': '🟡',
      busy: '🔴',
      offline: '⚪'
    };
    return icons[status] || '⚪';
  };

  const formatLastSeen = (timestamp) => {
    if (!timestamp) return 'Never';
    const now = new Date();
    const time = new Date(timestamp);
    const diffMinutes = Math.floor((now - time) / (1000 * 60));
    
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
    return `${Math.floor(diffMinutes / 1440)}d ago`;
  };

  const VolunteerCard = ({ volunteer }) => (
    <div 
      className="group bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all duration-300 cursor-pointer p-6"
      onClick={() => setSelectedVolunteer(volunteer)}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h4 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{volunteer.name}</h4>
          <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-sm font-semibold rounded-full capitalize mt-1">
            {volunteer.role?.replace(/-/g, ' ')}
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-lg">{getStatusIcon(volunteer.currentStatus)}</span>
          <span 
            className="px-3 py-1 text-white text-sm font-bold rounded-full capitalize"
            style={{ backgroundColor: getStatusColor(volunteer.currentStatus) }}
          >
            {volunteer.currentStatus}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center space-x-4 text-sm text-gray-600">
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            {volunteer.phone}
          </div>
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
            </svg>
            {volunteer.email}
          </div>
        </div>
        
        {volunteer.skills && volunteer.skills.length > 0 && (
          <div>
            <div className="text-sm font-semibold text-gray-700 mb-2">Skills:</div>
            <div className="flex flex-wrap gap-1">
              {volunteer.skills.slice(0, 3).map((skill, index) => (
                <span key={index} className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-md capitalize">
                  {skill}
                </span>
              ))}
              {volunteer.skills.length > 3 && (
                <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-md">
                  +{volunteer.skills.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <span className="text-xs text-gray-500">
            Last seen: {formatLastSeen(volunteer.lastLogin)}
          </span>
          {volunteer.currentAssignments && volunteer.currentAssignments.length > 0 && (
            <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs font-semibold rounded-md">
              {volunteer.currentAssignments.length} active
            </span>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      {/* Header Section */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 mb-6 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">👥 Volunteer Pool</h2>
            <p className="text-gray-600">Manage and coordinate your volunteer network</p>
          </div>
          
          {/* Filters */}
          <div className="flex flex-wrap gap-3">
            <select 
              value={filters.status} 
              onChange={(e) => setFilters({...filters, status: e.target.value})}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium"
            >
              <option value="">All Status</option>
              <option value="available">Available</option>
              <option value="en-route">En Route</option>
              <option value="busy">Busy</option>
              <option value="offline">Offline</option>
            </select>
            
            <select 
              value={filters.role} 
              onChange={(e) => setFilters({...filters, role: e.target.value})}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium"
            >
              <option value="">All Roles</option>
              <option value="field-lead">Field Lead</option>
              <option value="volunteer">Volunteer</option>
              <option value="operations-coordinator">Coordinator</option>
            </select>
            
            <input
              type="text"
              placeholder="Filter by skill..."
              value={filters.skill}
              onChange={(e) => setFilters({...filters, skill: e.target.value})}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            />
            
            <label className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm text-sm font-medium">
              <input
                type="checkbox"
                checked={filters.available}
                onChange={(e) => setFilters({...filters, available: e.target.checked})}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span>Available only</span>
            </label>
          </div>
        </div>
      </div>

      {/* Nearby Search Section */}
      {hasRole && hasRole(['org-admin', 'operations-coordinator']) && (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 mb-6 p-6">
          <div className="flex items-center mb-4">
            <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            </svg>
            <h3 className="text-xl font-bold text-gray-900">Find Nearby Volunteers</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
            <input
              type="number"
              placeholder="Latitude"
              value={nearbySearch.lat}
              onChange={(e) => setNearbySearch({...nearbySearch, lat: e.target.value})}
              step="any"
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <input
              type="number"
              placeholder="Longitude"
              value={nearbySearch.lng}
              onChange={(e) => setNearbySearch({...nearbySearch, lng: e.target.value})}
              step="any"
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <input
              type="number"
              placeholder="Radius (km)"
              value={nearbySearch.radius}
              onChange={(e) => setNearbySearch({...nearbySearch, radius: e.target.value})}
              min="1"
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <input
              type="text"
              placeholder="Required skills"
              value={nearbySearch.skills}
              onChange={(e) => setNearbySearch({...nearbySearch, skills: e.target.value})}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button 
              onClick={searchNearbyVolunteers} 
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg shadow-lg hover:from-blue-700 hover:to-indigo-700 transform hover:scale-105 transition-all duration-200"
            >
              🔍 Search
            </button>
          </div>
          
          {nearbyResults.length > 0 && (
            <div className="bg-blue-50 rounded-xl p-4">
              <h4 className="text-lg font-bold text-blue-900 mb-3">
                📍 Nearby Volunteers Found: {nearbyResults.length}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {nearbyResults.map(volunteer => (
                  <VolunteerCard key={volunteer._id} volunteer={volunteer} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 font-medium">Total Volunteers</p>
              <p className="text-3xl font-bold">{volunteers.length}</p>
            </div>
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 font-medium">Available Now</p>
              <p className="text-3xl font-bold">{volunteers.filter(v => v.currentStatus === 'available').length}</p>
            </div>
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 font-medium">Active</p>
              <p className="text-3xl font-bold">{volunteers.filter(v => ['available', 'en-route', 'busy'].includes(v.currentStatus)).length}</p>
            </div>
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Volunteers Grid */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600 font-medium">Loading volunteers...</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {volunteers.map(volunteer => (
              <VolunteerCard key={volunteer._id} volunteer={volunteer} />
            ))}
          </div>
        )}
      </div>

      {/* Volunteer Detail Modal */}
      {selectedVolunteer && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setSelectedVolunteer(null)}></div>
            
            <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold text-white">{selectedVolunteer.name}</h3>
                  <button 
                    className="text-white hover:text-gray-200 text-2xl font-bold"
                    onClick={() => setSelectedVolunteer(null)}
                  >
                    ×
                  </button>
                </div>
              </div>
              
              <div className="p-6 max-h-96 overflow-y-auto">
                <div className="space-y-6">
                  {/* Contact Information */}
                  <div className="bg-gray-50 rounded-xl p-4">
                    <h4 className="font-bold text-gray-900 mb-3 flex items-center">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      Contact Information
                    </h4>
                    <div className="space-y-2 text-sm">
                      <p><span className="font-semibold">Phone:</span> {selectedVolunteer.phone}</p>
                      <p><span className="font-semibold">Email:</span> {selectedVolunteer.email}</p>
                      <p><span className="font-semibold">Role:</span> {selectedVolunteer.role}</p>
                      <p className="flex items-center">
                        <span className="font-semibold mr-2">Status:</span>
                        <span 
                          className="px-3 py-1 text-white text-sm font-bold rounded-full capitalize flex items-center"
                          style={{ backgroundColor: getStatusColor(selectedVolunteer.currentStatus) }}
                        >
                          {getStatusIcon(selectedVolunteer.currentStatus)} {selectedVolunteer.currentStatus}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Skills & Certifications */}
                  {selectedVolunteer.skills && selectedVolunteer.skills.length > 0 && (
                    <div className="bg-green-50 rounded-xl p-4">
                      <h4 className="font-bold text-gray-900 mb-3 flex items-center">
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                        Skills & Certifications
                      </h4>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {selectedVolunteer.skills.map((skill, index) => (
                          <span key={index} className="px-3 py-1 bg-green-200 text-green-800 text-sm font-medium rounded-full capitalize">
                            {skill}
                          </span>
                        ))}
                      </div>
                      {selectedVolunteer.certifications && selectedVolunteer.certifications.length > 0 && (
                        <div>
                          <p className="font-semibold text-sm mb-2">Certifications:</p>
                          <ul className="list-disc list-inside space-y-1 text-sm">
                            {selectedVolunteer.certifications.map((cert, index) => (
                              <li key={index}>{cert}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Current Assignments */}
                  {selectedVolunteer.currentAssignments && selectedVolunteer.currentAssignments.length > 0 && (
                    <div className="bg-orange-50 rounded-xl p-4">
                      <h4 className="font-bold text-gray-900 mb-3 flex items-center">
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        Current Assignments
                      </h4>
                      <div className="space-y-2">
                        {selectedVolunteer.currentAssignments.map((assignment, index) => (
                          <div key={index} className="flex items-center justify-between bg-white p-3 rounded-lg">
                            <div>
                              <span className="font-semibold">#{assignment.requestId?.requestId}</span>
                              <span className="text-sm text-gray-600 ml-2">
                                {assignment.requestId?.type} - {assignment.requestId?.priority}
                              </span>
                            </div>
                            <span className="px-2 py-1 bg-orange-200 text-orange-800 text-xs font-semibold rounded-md">
                              {assignment.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Last Known Location */}
                  {selectedVolunteer.lastLocation && (
                    <div className="bg-blue-50 rounded-xl p-4">
                      <h4 className="font-bold text-gray-900 mb-3 flex items-center">
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        </svg>
                        Last Known Location
                      </h4>
                      <div className="space-y-2 text-sm">
                        <p><span className="font-semibold">Coordinates:</span> {selectedVolunteer.lastLocation.lat}, {selectedVolunteer.lastLocation.lng}</p>
                        <p><span className="font-semibold">Updated:</span> {formatLastSeen(selectedVolunteer.lastLocation.timestamp)}</p>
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

export default VolunteerPool;