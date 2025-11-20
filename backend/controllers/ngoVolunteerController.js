import NGOUser from '../models/ngoUserModel.js';
import VolunteerAssignment from '../models/volunteerAssignmentModel.js';
import NGORequest from '../models/ngoRequestModel.js';
import NGO from '../models/ngoModel.js';

// @desc    Get volunteers for organization
// @route   GET /api/ngo/volunteers
// @access  Private (Org Admin, Operations Coordinator)
export const getVolunteers = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, role, skill, available } = req.query;
    const orgId = req.user.orgId;

    let query = { orgId, isActive: true };
    
    if (status) query.currentStatus = status;
    if (role) query.role = role;
    if (skill) query.skills = { $in: [skill] };
    if (available === 'true') query.currentStatus = { $in: ['available', 'offline'] };

    const volunteers = await NGOUser.find(query)
      .select('-password')
      .sort({ name: 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const totalVolunteers = await NGOUser.countDocuments(query);

    // Get current assignments for each volunteer
    const volunteerIds = volunteers.map(v => v._id);
    const currentAssignments = await VolunteerAssignment.find({
      volunteerId: { $in: volunteerIds },
      status: { $in: ['assigned', 'accepted', 'en-route', 'arrived'] }
    }).populate('requestId', 'requestId type priority location.address');

    // Map assignments to volunteers
    const volunteersWithAssignments = volunteers.map(volunteer => {
      const assignments = currentAssignments.filter(
        a => a.volunteerId.toString() === volunteer._id.toString()
      );
      return {
        ...volunteer.toObject(),
        currentAssignments: assignments
      };
    });

    res.json({
      volunteers: volunteersWithAssignments,
      totalVolunteers,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalVolunteers / limit)
    });
  } catch (error) {
    console.error('Get volunteers error:', error);
    res.status(500).json({ message: 'Server error fetching volunteers' });
  }
};

// @desc    Get available volunteers near location
// @route   GET /api/ngo/volunteers/nearby
// @access  Private (Operations Coordinator, Org Admin)
export const getNearbyVolunteers = async (req, res) => {
  try {
    const { lat, lng, radius = 10, skills } = req.query; // radius in km
    const orgId = req.user.orgId;

    if (!lat || !lng) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    const radiusInRadians = radius / 6371; // Earth radius in km

    let query = {
      orgId,
      isActive: true,
      currentStatus: { $in: ['available', 'offline'] },
      'lastLocation.lat': { $ne: null },
      'lastLocation.lng': { $ne: null }
    };

    if (skills) {
      const skillArray = Array.isArray(skills) ? skills : [skills];
      query.skills = { $in: skillArray };
    }

    const volunteers = await NGOUser.aggregate([
      { $match: query },
      {
        $addFields: {
          distance: {
            $multiply: [
              6371, // Earth radius in km
              {
                $acos: {
                  $add: [
                    {
                      $multiply: [
                        { $sin: { $multiply: [{ $divide: [parseFloat(lat), 180] }, Math.PI] } },
                        { $sin: { $multiply: [{ $divide: ['$lastLocation.lat', 180] }, Math.PI] } }
                      ]
                    },
                    {
                      $multiply: [
                        { $cos: { $multiply: [{ $divide: [parseFloat(lat), 180] }, Math.PI] } },
                        { $cos: { $multiply: [{ $divide: ['$lastLocation.lat', 180] }, Math.PI] } },
                        { $cos: {
                          $subtract: [
                            { $multiply: [{ $divide: ['$lastLocation.lng', 180] }, Math.PI] },
                            { $multiply: [{ $divide: [parseFloat(lng), 180] }, Math.PI] }
                          ]
                        }}
                      ]
                    }
                  ]
                }
              }
            ]
          }
        }
      },
      { $match: { distance: { $lte: parseFloat(radius) } } },
      { $sort: { distance: 1 } },
      { $project: { password: 0 } }
    ]);

    res.json({ volunteers });
  } catch (error) {
    console.error('Nearby volunteers error:', error);
    res.status(500).json({ message: 'Server error finding nearby volunteers' });
  }
};

// @desc    Get volunteer assignments
// @route   GET /api/ngo/volunteers/:id/assignments
// @access  Private
export const getVolunteerAssignments = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 20, status } = req.query;

    // Check if user can view this volunteer's assignments
    if (req.user.id !== id && req.user.role !== 'org-admin' && req.user.role !== 'operations-coordinator') {
      return res.status(403).json({ message: 'Access denied' });
    }

    let query = { volunteerId: id };
    if (status) query.status = status;

    const assignments = await VolunteerAssignment.find(query)
      .populate('requestId', 'requestId type priority urgency location description status')
      .populate('assignedBy', 'name role')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const totalAssignments = await VolunteerAssignment.countDocuments(query);

    res.json({
      assignments,
      totalAssignments,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalAssignments / limit)
    });
  } catch (error) {
    console.error('Volunteer assignments error:', error);
    res.status(500).json({ message: 'Server error fetching assignments' });
  }
};

// @desc    Accept/Decline assignment
// @route   PUT /api/ngo/volunteers/assignments/:assignmentId/respond
// @access  Private (Field Lead, Volunteer)
export const respondToAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { response, eta, notes } = req.body; // response: 'accepted' or 'declined'

    const assignment = await VolunteerAssignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Verify the volunteer owns this assignment
    if (assignment.volunteerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to respond to this assignment' });
    }

    assignment.status = response;
    if (response === 'accepted') {
      assignment.expectedArrival = eta ? new Date(eta) : assignment.expectedArrival;
      
      // Update volunteer status
      await NGOUser.findByIdAndUpdate(req.user.id, {
        currentStatus: 'assigned'
      });
    } else {
      // Update volunteer status back to available
      await NGOUser.findByIdAndUpdate(req.user.id, {
        currentStatus: 'available'
      });
    }

    // Add check-in record
    assignment.checkIns.push({
      status: response,
      notes: notes || `Assignment ${response}`,
      timestamp: new Date()
    });

    await assignment.save();

    // Update request status if all volunteers have responded
    if (response === 'accepted') {
      await NGORequest.findByIdAndUpdate(assignment.requestId, {
        status: 'accepted'
      });
    }

    // Broadcast update
    if (req.app.locals.io) {
      req.app.locals.io.to(`org-${assignment.orgId}`).emit('assignmentResponse', {
        assignmentId,
        volunteerId: req.user.id,
        volunteerName: req.user.name,
        response,
        eta
      });
    }

    res.json({
      message: `Assignment ${response} successfully`,
      assignment
    });
  } catch (error) {
    console.error('Assignment response error:', error);
    res.status(500).json({ message: 'Server error responding to assignment' });
  }
};

// @desc    Update assignment status (en-route, arrived, completed)
// @route   PUT /api/ngo/volunteers/assignments/:assignmentId/status
// @access  Private (Field Lead, Volunteer)
export const updateAssignmentStatus = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { status, location, notes, photos, resourcesUsed } = req.body;

    const assignment = await VolunteerAssignment.findById(assignmentId)
      .populate('requestId');
    
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Verify the volunteer owns this assignment
    if (assignment.volunteerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this assignment' });
    }

    assignment.status = status;

    // Handle specific status updates
    if (status === 'arrived') {
      assignment.actualArrival = new Date();
      
      // Update volunteer status and location
      await NGOUser.findByIdAndUpdate(req.user.id, {
        currentStatus: 'busy',
        lastLocation: location ? {
          lat: location.lat,
          lng: location.lng,
          timestamp: new Date()
        } : undefined
      });
    } else if (status === 'completed') {
      assignment.completion = {
        completedAt: new Date(),
        outcome: 'successful',
        notes: notes || '',
        photos: photos || [],
        resourcesUsed: resourcesUsed || []
      };
      assignment.actualDuration = assignment.actualArrival ? 
        Math.floor((new Date() - assignment.actualArrival) / (1000 * 60)) : null;

      // Update volunteer status back to available
      await NGOUser.findByIdAndUpdate(req.user.id, {
        currentStatus: 'available'
      });

      // Update request status
      const allAssignments = await VolunteerAssignment.find({
        requestId: assignment.requestId,
        status: { $ne: 'completed' }
      });

      if (allAssignments.length === 0) {
        await NGORequest.findByIdAndUpdate(assignment.requestId, {
          status: 'resolved'
        });
      }
    }

    // Add check-in
    assignment.checkIns.push({
      status,
      notes: notes || `Status updated to ${status}`,
      location: location || null,
      timestamp: new Date()
    });

    await assignment.save();

    // Broadcast update
    if (req.app.locals.io) {
      req.app.locals.io.to(`org-${assignment.orgId}`).emit('assignmentStatusUpdate', {
        assignmentId,
        requestId: assignment.requestId,
        volunteerId: req.user.id,
        volunteerName: req.user.name,
        status,
        location,
        timestamp: new Date()
      });
    }

    res.json({
      message: 'Assignment status updated successfully',
      assignment
    });
  } catch (error) {
    console.error('Assignment status update error:', error);
    res.status(500).json({ message: 'Server error updating assignment status' });
  }
};

// @desc    Add volunteer check-in
// @route   POST /api/ngo/volunteers/assignments/:assignmentId/checkin
// @access  Private (Field Lead, Volunteer)
export const addVolunteerCheckIn = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { location, notes, emergencyFlag } = req.body;

    const assignment = await VolunteerAssignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Verify the volunteer owns this assignment
    if (assignment.volunteerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to check in to this assignment' });
    }

    // Add check-in
    assignment.checkIns.push({
      location: location || null,
      notes: notes || 'Regular check-in',
      emergencyFlag: emergencyFlag || false,
      timestamp: new Date()
    });

    // Update volunteer location if provided
    if (location) {
      await NGOUser.findByIdAndUpdate(req.user.id, {
        lastLocation: {
          lat: location.lat,
          lng: location.lng,
          timestamp: new Date()
        }
      });
    }

    await assignment.save();

    // Broadcast check-in (especially if emergency)
    if (req.app.locals.io) {
      req.app.locals.io.to(`org-${assignment.orgId}`).emit('volunteerCheckIn', {
        assignmentId,
        volunteerId: req.user.id,
        volunteerName: req.user.name,
        location,
        emergencyFlag,
        timestamp: new Date()
      });
    }

    res.json({
      message: 'Check-in recorded successfully',
      checkIn: assignment.checkIns[assignment.checkIns.length - 1]
    });
  } catch (error) {
    console.error('Check-in error:', error);
    res.status(500).json({ message: 'Server error recording check-in' });
  }
};

// @desc    Get volunteer statistics
// @route   GET /api/ngo/volunteers/:id/stats
// @access  Private
export const getVolunteerStats = async (req, res) => {
  try {
    const { id } = req.params;
    const { timeframe = '30' } = req.query; // days

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(timeframe));

    const stats = await VolunteerAssignment.aggregate([
      {
        $match: {
          volunteerId: mongoose.Types.ObjectId(id),
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: null,
          totalAssignments: { $sum: 1 },
          completedAssignments: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          averageDuration: { $avg: '$actualDuration' },
          totalHours: { $sum: { $divide: ['$actualDuration', 60] } }
        }
      }
    ]);

    const volunteerStats = stats.length > 0 ? stats[0] : {
      totalAssignments: 0,
      completedAssignments: 0,
      averageDuration: 0,
      totalHours: 0
    };

    res.json({ stats: volunteerStats, timeframe: parseInt(timeframe) });
  } catch (error) {
    console.error('Volunteer stats error:', error);
    res.status(500).json({ message: 'Server error fetching volunteer statistics' });
  }
};