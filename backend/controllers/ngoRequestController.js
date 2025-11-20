import NGORequest from '../models/ngoRequestModel.js';
import VolunteerAssignment from '../models/volunteerAssignmentModel.js';
import NGOUser from '../models/ngoUserModel.js';
import NGO from '../models/ngoModel.js';

// @desc    Get triage queue for organization
// @route   GET /api/ngo/requests/triage
// @access  Private (Operations Coordinator, Org Admin)
export const getTriageQueue = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, priority, type, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    const orgId = req.user.orgId;

    // Build query
    let query = {
      $or: [
        { 'assignment.assignedOrg': orgId },
        { 'assignment.assignedOrg': { $exists: false }, status: 'new' }
      ]
    };

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (type) query.type = type;

    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const requests = await NGORequest.find(query)
      .populate('assignment.assignedOrg', 'name')
      .populate('assignment.assignedVolunteers', 'name role currentStatus')
      .populate('assignment.assignedBy', 'name role')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const totalRequests = await NGORequest.countDocuments(query);

    res.json({
      requests,
      totalRequests,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalRequests / limit)
    });
  } catch (error) {
    console.error('Triage queue error:', error);
    res.status(500).json({ message: 'Server error fetching triage queue' });
  }
};

// @desc    Create new request
// @route   POST /api/ngo/requests
// @access  Public/Private
export const createRequest = async (req, res) => {
  try {
    const {
      reporter,
      type,
      priority,
      urgency,
      location,
      description,
      affectedCount,
      specialNeeds,
      media,
      sourceType = 'web'
    } = req.body;

    // Validate required fields
    if (!reporter?.name || !reporter?.phone || !type || !location?.lat || !location?.lng || !description) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const newRequest = new NGORequest({
      sourceType,
      reporter,
      type,
      priority: priority || 'medium',
      urgency: urgency || 'standard',
      location,
      description,
      affectedCount: affectedCount || 1,
      specialNeeds: specialNeeds || [],
      media: media || []
    });

    // Add initial activity log
    if (req.user) {
      newRequest.addActivity('Request created', req.user.id, 'Request submitted via portal', {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });
    }

    await newRequest.save();

    // Broadcast to relevant NGOs
    if (req.app.locals.broadcastReport) {
      req.app.locals.broadcastReport('new-request', newRequest);
    }

    res.status(201).json({
      message: 'Request created successfully',
      request: newRequest
    });
  } catch (error) {
    console.error('Request creation error:', error);
    res.status(500).json({ message: 'Server error creating request' });
  }
};

// @desc    Update request priority/status
// @route   PUT /api/ngo/requests/:id/triage
// @access  Private (Operations Coordinator, Org Admin)
export const triageRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { priority, urgency, tags, validationNotes, status } = req.body;

    const request = await NGORequest.findById(id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Update fields
    if (priority) request.priority = priority;
    if (urgency) request.urgency = urgency;
    if (tags) request.tags = tags;
    if (status) request.status = status || 'triaged';

    // Update validation
    request.validation = {
      isValidated: true,
      validatedBy: req.user.id,
      validatedAt: new Date(),
      validationNotes: validationNotes || ''
    };

    // Add activity log
    request.addActivity('Request triaged', req.user.id, 
      `Priority: ${priority}, Urgency: ${urgency}`, {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

    await request.save();

    // Broadcast update
    if (req.app.locals.io) {
      req.app.locals.io.to(`org-${req.user.orgId}`).emit('requestTriaged', request);
    }

    res.json({
      message: 'Request triaged successfully',
      request
    });
  } catch (error) {
    console.error('Triage error:', error);
    res.status(500).json({ message: 'Server error during triage' });
  }
};

// @desc    Assign volunteers to request
// @route   POST /api/ngo/requests/:id/assign
// @access  Private (Operations Coordinator, Org Admin)
export const assignVolunteers = async (req, res) => {
  try {
    const { id } = req.params;
    const { volunteerIds, equipment, instructions, expectedArrival } = req.body;

    const request = await NGORequest.findById(id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Verify volunteers exist and are available
    const volunteers = await NGOUser.find({
      _id: { $in: volunteerIds },
      orgId: req.user.orgId,
      currentStatus: { $in: ['available', 'offline'] }
    });

    if (volunteers.length !== volunteerIds.length) {
      return res.status(400).json({ message: 'Some volunteers are not available' });
    }

    // Update request assignment
    request.assignment = {
      assignedOrg: req.user.orgId,
      assignedVolunteers: volunteerIds,
      assignedBy: req.user.id,
      assignedAt: new Date(),
      expectedArrival: expectedArrival ? new Date(expectedArrival) : null,
      requiredEquipment: equipment || [],
      notes: instructions || ''
    };

    request.status = 'assigned';

    // Add activity log
    request.addActivity('Volunteers assigned', req.user.id, 
      `Assigned ${volunteers.map(v => v.name).join(', ')}`, {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

    await request.save();

    // Create volunteer assignments
    const assignments = volunteerIds.map(volunteerId => ({
      requestId: id,
      volunteerId,
      orgId: req.user.orgId,
      assignedBy: req.user.id,
      priority: request.priority,
      expectedArrival: expectedArrival ? new Date(expectedArrival) : null,
      instructions: instructions || '',
      equipmentAssigned: equipment || []
    }));

    await VolunteerAssignment.insertMany(assignments);

    // Update volunteer status
    await NGOUser.updateMany(
      { _id: { $in: volunteerIds } },
      { currentStatus: 'assigned' }
    );

    // Broadcast assignment
    if (req.app.locals.io) {
      volunteerIds.forEach(volunteerId => {
        req.app.locals.io.to(`user-${volunteerId}`).emit('newAssignment', {
          requestId: id,
          request: request,
          assignment: assignments.find(a => a.volunteerId === volunteerId)
        });
      });
    }

    res.json({
      message: 'Volunteers assigned successfully',
      request,
      assignments
    });
  } catch (error) {
    console.error('Assignment error:', error);
    res.status(500).json({ message: 'Server error during assignment' });
  }
};

// @desc    Get request details
// @route   GET /api/ngo/requests/:id
// @access  Private
export const getRequestDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const request = await NGORequest.findById(id)
      .populate('assignment.assignedOrg', 'name contactInfo')
      .populate('assignment.assignedVolunteers', 'name role phone currentStatus lastLocation')
      .populate('assignment.assignedBy', 'name role')
      .populate('validation.validatedBy', 'name role')
      .populate('resolution.resolvedBy', 'name role')
      .populate('activityLog.performedBy', 'name role')
      .populate('partnerOrgs.orgId', 'name contactInfo');

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Check if user has permission to view this request
    const userOrgId = req.user.orgId.toString();
    const assignedOrgId = request.assignment?.assignedOrg?._id?.toString();
    const isPartnerOrg = request.partnerOrgs.some(p => p.orgId._id.toString() === userOrgId);

    if (assignedOrgId !== userOrgId && !isPartnerOrg && req.user.role !== 'org-admin') {
      return res.status(403).json({ message: 'Access denied to this request' });
    }

    res.json({ request });
  } catch (error) {
    console.error('Request details error:', error);
    res.status(500).json({ message: 'Server error fetching request details' });
  }
};

// @desc    Update request status
// @route   PUT /api/ngo/requests/:id/status
// @access  Private
export const updateRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes, location, photos, resourcesUsed } = req.body;

    const request = await NGORequest.findById(id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Validate status transition
    const validTransitions = {
      'new': ['triaged', 'cancelled'],
      'triaged': ['assigned', 'cancelled'],
      'assigned': ['en-route', 'cancelled'],
      'en-route': ['in-progress', 'assigned'],
      'in-progress': ['resolved', 'assigned'],
      'resolved': ['closed'],
      'cancelled': [],
      'transferred': [],
      'closed': []
    };

    if (!validTransitions[request.status]?.includes(status)) {
      return res.status(400).json({ 
        message: `Invalid status transition from ${request.status} to ${status}` 
      });
    }

    // Update status using the model method
    request.updateStatus(status, req.user.id, notes || '', {
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    // Handle specific status updates
    if (status === 'resolved') {
      request.resolution = {
        ...request.resolution,
        resolvedAt: new Date(),
        resolvedBy: req.user.id,
        outcome: 'successful', // Default, can be updated later
        resourcesUsed: resourcesUsed || [],
        finalReport: notes || '',
        photos: photos || []
      };
    }

    // Update volunteer location if provided
    if (location && req.user.role === 'field-lead') {
      await NGOUser.findByIdAndUpdate(req.user.id, {
        lastLocation: {
          lat: location.lat,
          lng: location.lng,
          timestamp: new Date()
        }
      });
    }

    await request.save();

    // Broadcast status update
    if (req.app.locals.io) {
      req.app.locals.io.to(`org-${req.user.orgId}`).emit('requestStatusUpdate', {
        requestId: id,
        status,
        updatedBy: req.user.name,
        timestamp: new Date()
      });
    }

    res.json({
      message: 'Request status updated successfully',
      request
    });
  } catch (error) {
    console.error('Status update error:', error);
    res.status(500).json({ message: 'Server error updating request status' });
  }
};

// @desc    Get requests for map view
// @route   GET /api/ngo/requests/map
// @access  Private
export const getRequestsForMap = async (req, res) => {
  try {
    const { bbox, status, type, priority, orgOnly } = req.query;
    
    let query = {};
    
    // Filter by organization if requested
    if (orgOnly === 'true') {
      query['assignment.assignedOrg'] = req.user.orgId;
    }
    
    // Filter by bounding box
    if (bbox) {
      const [minLng, minLat, maxLng, maxLat] = bbox.split(',').map(Number);
      query['location.lat'] = { $gte: minLat, $lte: maxLat };
      query['location.lng'] = { $gte: minLng, $lte: maxLng };
    }
    
    if (status) query.status = status;
    if (type) query.type = type;
    if (priority) query.priority = priority;

    const requests = await NGORequest.find(query)
      .select('requestId type priority urgency status location reporter.name createdAt assignment.assignedOrg')
      .populate('assignment.assignedOrg', 'name')
      .sort({ createdAt: -1 })
      .limit(1000); // Limit for performance

    res.json({ requests });
  } catch (error) {
    console.error('Map requests error:', error);
    res.status(500).json({ message: 'Server error fetching map requests' });
  }
};

// @desc    Transfer request to another organization
// @route   POST /api/ngo/requests/:id/transfer
// @access  Private (Org Admin, Operations Coordinator)
export const transferRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { targetOrgId, notes, partnerRole = 'lead' } = req.body;

    const request = await NGORequest.findById(id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Verify current organization owns the request
    if (request.assignment?.assignedOrg?.toString() !== req.user.orgId.toString()) {
      return res.status(403).json({ message: 'Not authorized to transfer this request' });
    }

    // Verify target organization exists
    const targetOrg = await NGO.findById(targetOrgId);
    if (!targetOrg) {
      return res.status(404).json({ message: 'Target organization not found' });
    }

    // Add partner organization
    request.partnerOrgs.push({
      orgId: targetOrgId,
      role: partnerRole,
      addedBy: req.user.id
    });

    // Update assignment
    request.assignment.assignedOrg = targetOrgId;
    request.status = 'transferred';

    // Add activity log
    request.addActivity('Request transferred', req.user.id, 
      `Transferred to ${targetOrg.name}. Notes: ${notes || 'No notes'}`, {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

    await request.save();

    res.json({
      message: 'Request transferred successfully',
      request
    });
  } catch (error) {
    console.error('Transfer error:', error);
    res.status(500).json({ message: 'Server error during transfer' });
  }
};