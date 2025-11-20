import React, { useState, useEffect, useRef } from 'react';
import { useNGOAuth } from '../../contexts/NGOAuthContext';

const NGOMap = () => {
  const { getAuthHeaders } = useNGOAuth();
  const mapRef = useRef(null);
  const [map, setMap] = useState(null);
  const [requests, setRequests] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [markers, setMarkers] = useState([]);
  const [filters, setFilters] = useState({
    status: '',
    type: '',
    priority: '',
    orgOnly: true
  });
  const [selectedRequest, setSelectedRequest] = useState(null);

  useEffect(() => {
    initializeMap();
    fetchMapData();
  }, []);

  useEffect(() => {
    fetchMapData();
  }, [filters]);

  useEffect(() => {
    updateMapMarkers();
  }, [requests, volunteers, map]);

  const initializeMap = () => {
    if (window.google && mapRef.current) {
      const mapInstance = new window.google.maps.Map(mapRef.current, {
        zoom: 10,
        center: { lat: 40.7128, lng: -74.0060 }, // Default to NYC, should be dynamic
        mapTypeId: 'roadmap'
      });
      setMap(mapInstance);
    }
  };

  const fetchMapData = async () => {
    try {
      // Fetch requests for map
      const requestParams = new URLSearchParams(filters).toString();
      const requestsResponse = await fetch(`/api/ngo/requests/map?${requestParams}`, {
        headers: getAuthHeaders()
      });

      if (requestsResponse.ok) {
        const requestsData = await requestsResponse.json();
        setRequests(requestsData.requests);
      }

      // Fetch volunteers for map
      const volunteersResponse = await fetch('/api/ngo/volunteers?available=true', {
        headers: getAuthHeaders()
      });

      if (volunteersResponse.ok) {
        const volunteersData = await volunteersResponse.json();
        setVolunteers(volunteersData.volunteers.filter(v => v.lastLocation?.lat && v.lastLocation?.lng));
      }
    } catch (error) {
      console.error('Error fetching map data:', error);
    }
  };

  const updateMapMarkers = () => {
    if (!map) return;

    // Clear existing markers
    markers.forEach(marker => marker.setMap(null));
    const newMarkers = [];

    // Add request markers
    requests.forEach(request => {
      if (request.location?.lat && request.location?.lng) {
        const marker = new window.google.maps.Marker({
          position: { lat: request.location.lat, lng: request.location.lng },
          map: map,
          title: `${request.requestId} - ${request.type}`,
          icon: getRequestMarkerIcon(request.priority, request.status)
        });

        const infoWindow = new window.google.maps.InfoWindow({
          content: createRequestInfoWindow(request)
        });

        marker.addListener('click', () => {
          infoWindow.open(map, marker);
          setSelectedRequest(request);
        });

        newMarkers.push(marker);
      }
    });

    // Add volunteer markers
    volunteers.forEach(volunteer => {
      if (volunteer.lastLocation?.lat && volunteer.lastLocation?.lng) {
        const marker = new window.google.maps.Marker({
          position: { lat: volunteer.lastLocation.lat, lng: volunteer.lastLocation.lng },
          map: map,
          title: `${volunteer.name} - ${volunteer.currentStatus}`,
          icon: getVolunteerMarkerIcon(volunteer.currentStatus)
        });

        const infoWindow = new window.google.maps.InfoWindow({
          content: createVolunteerInfoWindow(volunteer)
        });

        marker.addListener('click', () => {
          infoWindow.open(map, marker);
        });

        newMarkers.push(marker);
      }
    });

    setMarkers(newMarkers);
  };

  const getRequestMarkerIcon = (priority, status) => {
    const colors = {
      immediate: '#dc3545',
      high: '#fd7e14',
      medium: '#ffc107',
      low: '#28a745'
    };
    
    const color = colors[priority] || '#6c757d';
    
    return {
      path: window.google.maps.SymbolPath.CIRCLE,
      scale: status === 'resolved' ? 6 : 10,
      fillColor: color,
      fillOpacity: status === 'resolved' ? 0.5 : 0.8,
      strokeWeight: 2,
      strokeColor: '#ffffff'
    };
  };

  const getVolunteerMarkerIcon = (status) => {
    const colors = {
      available: '#28a745',
      'en-route': '#ffc107',
      busy: '#dc3545',
      offline: '#6c757d'
    };
    
    return {
      path: window.google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
      scale: 8,
      fillColor: colors[status] || '#6c757d',
      fillOpacity: 0.8,
      strokeWeight: 2,
      strokeColor: '#ffffff'
    };
  };

  const createRequestInfoWindow = (request) => {
    return `
      <div style="max-width: 200px;">
        <h4>${request.requestId}</h4>
        <p><strong>Type:</strong> ${request.type}</p>
        <p><strong>Priority:</strong> ${request.priority}</p>
        <p><strong>Status:</strong> ${request.status}</p>
        <p><strong>Reporter:</strong> ${request.reporter?.name}</p>
        <p><strong>Time:</strong> ${new Date(request.createdAt).toLocaleString()}</p>
      </div>
    `;
  };

  const createVolunteerInfoWindow = (volunteer) => {
    return `
      <div style="max-width: 200px;">
        <h4>${volunteer.name}</h4>
        <p><strong>Role:</strong> ${volunteer.role}</p>
        <p><strong>Status:</strong> ${volunteer.currentStatus}</p>
        <p><strong>Skills:</strong> ${volunteer.skills?.slice(0, 3).join(', ') || 'None listed'}</p>
        <p><strong>Last Update:</strong> ${new Date(volunteer.lastLocation?.timestamp).toLocaleString()}</p>
      </div>
    `;
  };

  const centerMapOnLocation = (lat, lng) => {
    if (map) {
      map.setCenter({ lat, lng });
      map.setZoom(15);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      {/* Header Section */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 mb-6 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">🗺️ Live Operations Map</h2>
            <p className="text-gray-600">Real-time tracking of requests and volunteer locations</p>
          </div>
          
          {/* Map Controls */}
          <div className="flex flex-wrap gap-3 items-center">
            <select 
              value={filters.status} 
              onChange={(e) => setFilters({...filters, status: e.target.value})}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium"
            >
              <option value="">All Status</option>
              <option value="new">New</option>
              <option value="assigned">Assigned</option>
              <option value="en-route">En Route</option>
              <option value="resolved">Resolved</option>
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
            
            <label className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm text-sm font-medium">
              <input
                type="checkbox"
                checked={filters.orgOnly}
                onChange={(e) => setFilters({...filters, orgOnly: e.target.checked})}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span>My Organization Only</span>
            </label>

            <button 
              className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg shadow-lg hover:from-blue-700 hover:to-indigo-700 transform hover:scale-105 transition-all duration-200"
              onClick={fetchMapData}
            >
              🔄 Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-gradient-to-r from-red-500 to-pink-500 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 font-medium">Requests on Map</p>
              <p className="text-3xl font-bold">{requests.length}</p>
            </div>
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 font-medium">Active Volunteers</p>
              <p className="text-3xl font-bold">{volunteers.length}</p>
            </div>
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 515.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 font-medium">Immediate Priority</p>
              <p className="text-3xl font-bold">{requests.filter(r => r.priority === 'immediate').length}</p>
            </div>
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Map and Legend Container */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Map Container */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">Interactive Map</h3>
            </div>
            <div className="relative">
              <div ref={mapRef} className="w-full h-[600px]">
                {!window.google && (
                  <div className="w-full h-full flex items-center justify-center bg-gray-50">
                    <div className="text-center">
                      <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                      <p className="text-gray-600 font-medium">Loading Google Maps...</p>
                      <p className="text-gray-500 text-sm">Make sure Google Maps API is loaded</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Legend and Details Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Legend */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Legend</h3>
            
            {/* Request Legend */}
            <div className="mb-6">
              <h4 className="font-semibold text-gray-700 mb-3 flex items-center">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                </svg>
                Requests
              </h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 rounded-full bg-red-500"></div>
                  <span className="text-sm text-gray-600">Immediate Priority</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 rounded-full bg-orange-500"></div>
                  <span className="text-sm text-gray-600">High Priority</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 rounded-full bg-yellow-500"></div>
                  <span className="text-sm text-gray-600">Medium Priority</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 rounded-full bg-green-500"></div>
                  <span className="text-sm text-gray-600">Low Priority</span>
                </div>
              </div>
            </div>
            
            {/* Volunteer Legend */}
            <div>
              <h4 className="font-semibold text-gray-700 mb-3 flex items-center">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 515.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                Volunteers
              </h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-green-500 transform rotate-45"></div>
                  <span className="text-sm text-gray-600">Available</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-yellow-500 transform rotate-45"></div>
                  <span className="text-sm text-gray-600">En Route</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-red-500 transform rotate-45"></div>
                  <span className="text-sm text-gray-600">Busy</span>
                </div>
              </div>
            </div>
          </div>

          {/* Request Details */}
          {selectedRequest && (
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold">Request Details</h3>
                  <button 
                    className="text-white hover:text-gray-200 text-xl font-bold"
                    onClick={() => setSelectedRequest(null)}
                  >
                    ×
                  </button>
                </div>
              </div>
              
              <div className="p-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-lg font-bold text-gray-900 mb-2">#{selectedRequest.requestId}</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="font-semibold text-gray-600">Type:</span>
                        <span className="capitalize">{selectedRequest.type}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-semibold text-gray-600">Priority:</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-bold text-white ${
                          selectedRequest.priority === 'immediate' ? 'bg-red-500' :
                          selectedRequest.priority === 'high' ? 'bg-orange-500' :
                          selectedRequest.priority === 'medium' ? 'bg-yellow-500' :
                          'bg-green-500'
                        }`}>
                          {selectedRequest.priority}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-semibold text-gray-600">Status:</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                          selectedRequest.status === 'new' ? 'bg-blue-100 text-blue-800' :
                          selectedRequest.status === 'assigned' ? 'bg-yellow-100 text-yellow-800' :
                          selectedRequest.status === 'en-route' ? 'bg-orange-100 text-orange-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {selectedRequest.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="border-t border-gray-100 pt-4">
                    <div className="space-y-2 text-sm">
                      <p><span className="font-semibold">Reporter:</span> {selectedRequest.reporter?.name}</p>
                      <p><span className="font-semibold">Phone:</span> {selectedRequest.reporter?.phone}</p>
                      <p><span className="font-semibold">Location:</span> {selectedRequest.location?.address || `${selectedRequest.location?.lat}, ${selectedRequest.location?.lng}`}</p>
                      <p><span className="font-semibold">Created:</span> {new Date(selectedRequest.createdAt).toLocaleString()}</p>
                      
                      {selectedRequest.assignment?.assignedOrg && (
                        <p><span className="font-semibold">Assigned to:</span> {selectedRequest.assignment.assignedOrg.name}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="border-t border-gray-100 pt-4 space-y-3">
                    <button 
                      className="w-full px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
                      onClick={() => centerMapOnLocation(selectedRequest.location.lat, selectedRequest.location.lng)}
                    >
                      📍 Center on Map
                    </button>
                    
                    <button 
                      className="w-full px-4 py-2 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                      onClick={() => {/* Open request details */}}
                    >
                      👁️ View Full Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NGOMap;