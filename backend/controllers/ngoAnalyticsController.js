import NGORequest from '../models/ngoRequestModel.js';
import VolunteerAssignment from '../models/volunteerAssignmentModel.js';
import NGOUser from '../models/ngoUserModel.js';
import NGO from '../models/ngoModel.js';
import mongoose from 'mongoose';

// @desc    Get organization dashboard analytics
// @route   GET /api/ngo/analytics/dashboard
// @access  Private (All roles)
export const getDashboardAnalytics = async (req, res) => {
  try {
    const { timeframe = '7' } = req.query; // days
    const orgId = req.user.orgId;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(timeframe));

    // Parallel queries for better performance
    const [
      totalRequests,
      newRequests,
      assignedRequests,
      resolvedRequests,
      activeVolunteers,
      avgResponseTime,
      requestsByType,
      requestsByPriority
    ] = await Promise.all([
      // Total requests assigned to org
      NGORequest.countDocuments({
        'assignment.assignedOrg': orgId,
        createdAt: { $gte: startDate }
      }),
      
      // New requests in timeframe
      NGORequest.countDocuments({
        'assignment.assignedOrg': orgId,
        status: 'new',
        createdAt: { $gte: startDate }
      }),
      
      // Currently assigned requests
      NGORequest.countDocuments({
        'assignment.assignedOrg': orgId,
        status: { $in: ['assigned', 'en-route', 'in-progress'] }
      }),
      
      // Resolved requests in timeframe
      NGORequest.countDocuments({
        'assignment.assignedOrg': orgId,
        status: 'resolved',
        'resolution.resolvedAt': { $gte: startDate }
      }),
      
      // Active volunteers
      NGOUser.countDocuments({
        orgId,
        isActive: true,
        currentStatus: { $in: ['available', 'en-route', 'busy'] }
      }),
      
      // Average response time calculation
      NGORequest.aggregate([
        {
          $match: {
            'assignment.assignedOrg': new mongoose.Types.ObjectId(orgId),
            'assignment.assignedAt': { $exists: true },
            createdAt: { $gte: startDate }
          }
        },
        {
          $addFields: {
            responseTime: {
              $subtract: ['$assignment.assignedAt', '$createdAt']
            }
          }
        },
        {
          $group: {
            _id: null,
            avgResponseTime: { $avg: '$responseTime' }
          }
        }
      ]),
      
      // Requests by type
      NGORequest.aggregate([
        {
          $match: {
            'assignment.assignedOrg': new mongoose.Types.ObjectId(orgId),
            createdAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: '$type',
            count: { $sum: 1 }
          }
        }
      ]),
      
      // Requests by priority
      NGORequest.aggregate([
        {
          $match: {
            'assignment.assignedOrg': new mongoose.Types.ObjectId(orgId),
            createdAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: '$priority',
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    const averageResponseTimeMinutes = avgResponseTime.length > 0 ? 
      Math.round(avgResponseTime[0].avgResponseTime / (1000 * 60)) : 0;

    res.json({
      timeframe: parseInt(timeframe),
      summary: {
        totalRequests,
        newRequests,
        assignedRequests,
        resolvedRequests,
        activeVolunteers,
        averageResponseTimeMinutes
      },
      breakdown: {
        requestsByType,
        requestsByPriority
      }
    });
  } catch (error) {
    console.error('Dashboard analytics error:', error);
    res.status(500).json({ message: 'Server error fetching dashboard analytics' });
  }
};

// @desc    Get request hotspots
// @route   GET /api/ngo/analytics/hotspots
// @access  Private (Data Officer, Org Admin)
export const getRequestHotspots = async (req, res) => {
  try {
    const { timeframe = '30', type, priority } = req.query;
    const orgId = req.user.orgId;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(timeframe));

    let matchQuery = {
      'assignment.assignedOrg': new mongoose.Types.ObjectId(orgId),
      createdAt: { $gte: startDate },
      'location.lat': { $exists: true },
      'location.lng': { $exists: true }
    };

    if (type) matchQuery.type = type;
    if (priority) matchQuery.priority = priority;

    const hotspots = await NGORequest.aggregate([
      { $match: matchQuery },
      {
        $addFields: {
          // Round coordinates to create grid cells (approximately 1km grid)
          gridLat: { $round: [{ $multiply: ['$location.lat', 100] }] },
          gridLng: { $round: [{ $multiply: ['$location.lng', 100] }] }
        }
      },
      {
        $group: {
          _id: {
            lat: '$gridLat',
            lng: '$gridLng'
          },
          count: { $sum: 1 },
          requests: { $push: { 
            id: '$_id', 
            type: '$type', 
            priority: '$priority',
            status: '$status',
            location: '$location'
          }},
          avgLat: { $avg: '$location.lat' },
          avgLng: { $avg: '$location.lng' }
        }
      },
      {
        $match: { count: { $gte: 2 } } // Only areas with multiple requests
      },
      { $sort: { count: -1 } },
      { $limit: 50 }
    ]);

    res.json({ 
      hotspots: hotspots.map(h => ({
        location: { lat: h.avgLat, lng: h.avgLng },
        count: h.count,
        requests: h.requests
      })),
      timeframe: parseInt(timeframe)
    });
  } catch (error) {
    console.error('Hotspots error:', error);
    res.status(500).json({ message: 'Server error fetching hotspots data' });
  }
};

// @desc    Get volunteer performance analytics
// @route   GET /api/ngo/analytics/volunteers
// @access  Private (Data Officer, Org Admin)
export const getVolunteerAnalytics = async (req, res) => {
  try {
    const { timeframe = '30' } = req.query;
    const orgId = req.user.orgId;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(timeframe));

    const volunteerStats = await VolunteerAssignment.aggregate([
      {
        $match: {
          orgId: new mongoose.Types.ObjectId(orgId),
          createdAt: { $gte: startDate }
        }
      },
      {
        $lookup: {
          from: 'ngousers',
          localField: 'volunteerId',
          foreignField: '_id',
          as: 'volunteer'
        }
      },
      { $unwind: '$volunteer' },
      {
        $group: {
          _id: '$volunteerId',
          volunteerName: { $first: '$volunteer.name' },
          volunteerRole: { $first: '$volunteer.role' },
          totalAssignments: { $sum: 1 },
          completedAssignments: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          avgDuration: { $avg: '$actualDuration' },
          totalHours: { $sum: { $divide: ['$actualDuration', 60] } }
        }
      },
      {
        $addFields: {
          completionRate: {
            $multiply: [
              { $divide: ['$completedAssignments', '$totalAssignments'] },
              100
            ]
          }
        }
      },
      { $sort: { completionRate: -1, totalAssignments: -1 } }
    ]);

    // Overall volunteer metrics
    const totalVolunteers = await NGOUser.countDocuments({ orgId, isActive: true });
    const activeVolunteers = await NGOUser.countDocuments({ 
      orgId, 
      isActive: true,
      lastLogin: { $gte: startDate }
    });

    res.json({
      timeframe: parseInt(timeframe),
      summary: {
        totalVolunteers,
        activeVolunteers,
        utilizationRate: totalVolunteers > 0 ? (activeVolunteers / totalVolunteers * 100) : 0
      },
      volunteerStats
    });
  } catch (error) {
    console.error('Volunteer analytics error:', error);
    res.status(500).json({ message: 'Server error fetching volunteer analytics' });
  }
};

// @desc    Export analytics data
// @route   GET /api/ngo/analytics/export
// @access  Private (Data Officer, Org Admin)
export const exportAnalyticsData = async (req, res) => {
  try {
    const { format = 'csv', timeframe = '30', type = 'requests' } = req.query;
    const orgId = req.user.orgId;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(timeframe));

    let data = [];
    
    if (type === 'requests') {
      data = await NGORequest.find({
        'assignment.assignedOrg': orgId,
        createdAt: { $gte: startDate }
      })
      .populate('assignment.assignedVolunteers', 'name')
      .populate('assignment.assignedBy', 'name')
      .select('requestId type priority urgency status location reporter createdAt assignment.assignedAt resolution.resolvedAt')
      .lean();
    } else if (type === 'volunteers') {
      const volunteerData = await VolunteerAssignment.find({
        orgId,
        createdAt: { $gte: startDate }
      })
      .populate('volunteerId', 'name role')
      .populate('requestId', 'requestId type priority')
      .lean();
      
      data = volunteerData;
    }

    if (format === 'csv') {
      // Convert to CSV format
      const json2csvParser = new (await import('json2csv')).Parser();
      const csv = json2csvParser.parse(data);
      
      res.header('Content-Type', 'text/csv');
      res.attachment(`${type}_export_${Date.now()}.csv`);
      return res.send(csv);
    }

    // Default JSON format
    res.json({ 
      data, 
      exportedAt: new Date(),
      timeframe: parseInt(timeframe),
      type 
    });
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ message: 'Server error exporting data' });
  }
};

// @desc    Get response time trends
// @route   GET /api/ngo/analytics/response-trends
// @access  Private (Data Officer, Org Admin)
export const getResponseTrends = async (req, res) => {
  try {
    const { timeframe = '30' } = req.query;
    const orgId = req.user.orgId;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(timeframe));

    const trends = await NGORequest.aggregate([
      {
        $match: {
          'assignment.assignedOrg': new mongoose.Types.ObjectId(orgId),
          'assignment.assignedAt': { $exists: true },
          createdAt: { $gte: startDate }
        }
      },
      {
        $addFields: {
          responseTime: {
            $subtract: ['$assignment.assignedAt', '$createdAt']
          },
          date: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          }
        }
      },
      {
        $group: {
          _id: '$date',
          avgResponseTime: { $avg: '$responseTime' },
          totalRequests: { $sum: 1 },
          minResponseTime: { $min: '$responseTime' },
          maxResponseTime: { $max: '$responseTime' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Convert response times from milliseconds to minutes
    const processedTrends = trends.map(trend => ({
      date: trend._id,
      avgResponseTimeMinutes: Math.round(trend.avgResponseTime / (1000 * 60)),
      totalRequests: trend.totalRequests,
      minResponseTimeMinutes: Math.round(trend.minResponseTime / (1000 * 60)),
      maxResponseTimeMinutes: Math.round(trend.maxResponseTime / (1000 * 60))
    }));

    res.json({ 
      trends: processedTrends,
      timeframe: parseInt(timeframe)
    });
  } catch (error) {
    console.error('Response trends error:', error);
    res.status(500).json({ message: 'Server error fetching response trends' });
  }
};