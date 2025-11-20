import NGO from '../models/ngoModel.js';
import NGOUser from '../models/ngoUserModel.js';
import NGORequest from '../models/ngoRequestModel.js';

// @desc    Get organization details
// @route   GET /api/ngo/organization
// @access  Private (All roles)
export const getOrganization = async (req, res) => {
  try {
    const org = await NGO.findById(req.user.orgId);
    if (!org) {
      return res.status(404).json({ message: 'Organization not found' });
    }

    res.json({ organization: org });
  } catch (error) {
    console.error('Get organization error:', error);
    res.status(500).json({ message: 'Server error fetching organization details' });
  }
};

// @desc    Update organization details
// @route   PUT /api/ngo/organization
// @access  Private (Org Admin only)
export const updateOrganization = async (req, res) => {
  try {
    const {
      name,
      description,
      contactInfo,
      headquarters,
      specializations,
      settings
    } = req.body;

    const org = await NGO.findById(req.user.orgId);
    if (!org) {
      return res.status(404).json({ message: 'Organization not found' });
    }

    // Update allowed fields
    if (name) org.name = name;
    if (description) org.description = description;
    if (contactInfo) org.contactInfo = { ...org.contactInfo, ...contactInfo };
    if (headquarters) org.headquarters = { ...org.headquarters, ...headquarters };
    if (specializations) org.specializations = specializations;
    if (settings) org.settings = { ...org.settings, ...settings };

    await org.save();

    res.json({
      message: 'Organization updated successfully',
      organization: org
    });
  } catch (error) {
    console.error('Update organization error:', error);
    res.status(500).json({ message: 'Server error updating organization' });
  }
};

// @desc    Get organization inventory
// @route   GET /api/ngo/organization/inventory
// @access  Private (Org Admin, Operations Coordinator)
export const getInventory = async (req, res) => {
  try {
    const org = await NGO.findById(req.user.orgId).select('inventory');
    if (!org) {
      return res.status(404).json({ message: 'Organization not found' });
    }

    res.json({ inventory: org.inventory });
  } catch (error) {
    console.error('Get inventory error:', error);
    res.status(500).json({ message: 'Server error fetching inventory' });
  }
};

// @desc    Update organization inventory
// @route   PUT /api/ngo/organization/inventory
// @access  Private (Org Admin, Operations Coordinator)
export const updateInventory = async (req, res) => {
  try {
    const { inventory } = req.body;

    const org = await NGO.findByIdAndUpdate(
      req.user.orgId,
      { inventory },
      { new: true }
    ).select('inventory');

    if (!org) {
      return res.status(404).json({ message: 'Organization not found' });
    }

    res.json({
      message: 'Inventory updated successfully',
      inventory: org.inventory
    });
  } catch (error) {
    console.error('Update inventory error:', error);
    res.status(500).json({ message: 'Server error updating inventory' });
  }
};

// @desc    Get organization team members
// @route   GET /api/ngo/organization/team
// @access  Private (Org Admin, Operations Coordinator)
export const getTeamMembers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, status } = req.query;

    let query = { orgId: req.user.orgId };
    if (role) query.role = role;
    if (status) query.currentStatus = status;

    const teamMembers = await NGOUser.find(query)
      .select('-password')
      .sort({ role: 1, name: 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const totalMembers = await NGOUser.countDocuments(query);

    res.json({
      teamMembers,
      totalMembers,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalMembers / limit)
    });
  } catch (error) {
    console.error('Get team members error:', error);
    res.status(500).json({ message: 'Server error fetching team members' });
  }
};

// @desc    Update team member role/status
// @route   PUT /api/ngo/organization/team/:userId
// @access  Private (Org Admin only)
export const updateTeamMember = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role, isActive, skills, certifications } = req.body;

    // Verify the user belongs to the same organization
    const user = await NGOUser.findOne({ _id: userId, orgId: req.user.orgId });
    if (!user) {
      return res.status(404).json({ message: 'Team member not found' });
    }

    // Update allowed fields
    if (role) user.role = role;
    if (typeof isActive === 'boolean') user.isActive = isActive;
    if (skills) user.skills = skills;
    if (certifications) user.certifications = certifications;

    await user.save();

    res.json({
      message: 'Team member updated successfully',
      user: await NGOUser.findById(userId).select('-password')
    });
  } catch (error) {
    console.error('Update team member error:', error);
    res.status(500).json({ message: 'Server error updating team member' });
  }
};

// @desc    Get organization statistics
// @route   GET /api/ngo/organization/stats
// @access  Private (All roles)
export const getOrganizationStats = async (req, res) => {
  try {
    const { timeframe = '30' } = req.query; // days
    const orgId = req.user.orgId;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(timeframe));

    const [org, totalVolunteers, activeVolunteers, totalRequests, resolvedRequests] = await Promise.all([
      NGO.findById(orgId),
      NGOUser.countDocuments({ orgId, isActive: true }),
      NGOUser.countDocuments({ 
        orgId, 
        isActive: true, 
        currentStatus: { $in: ['available', 'en-route', 'busy'] } 
      }),
      NGORequest.countDocuments({ 
        'assignment.assignedOrg': orgId,
        createdAt: { $gte: startDate }
      }),
      NGORequest.countDocuments({ 
        'assignment.assignedOrg': orgId,
        status: 'resolved',
        'resolution.resolvedAt': { $gte: startDate }
      })
    ]);

    if (!org) {
      return res.status(404).json({ message: 'Organization not found' });
    }

    const stats = {
      organization: {
        name: org.name,
        trustScore: org.trustScore,
        specializations: org.specializations,
        operationalStatus: org.operationalStatus
      },
      volunteers: {
        total: totalVolunteers,
        active: activeVolunteers,
        utilizationRate: totalVolunteers > 0 ? (activeVolunteers / totalVolunteers * 100) : 0
      },
      requests: {
        total: totalRequests,
        resolved: resolvedRequests,
        resolutionRate: totalRequests > 0 ? (resolvedRequests / totalRequests * 100) : 0
      },
      inventory: {
        totalItems: org.inventory.length,
        availableItems: org.inventory.filter(item => item.available > 0).length
      }
    };

    res.json({ stats, timeframe: parseInt(timeframe) });
  } catch (error) {
    console.error('Organization stats error:', error);
    res.status(500).json({ message: 'Server error fetching organization statistics' });
  }
};

// @desc    Get partner organizations
// @route   GET /api/ngo/organization/partners
// @access  Private (Org Admin, Operations Coordinator)
export const getPartnerOrganizations = async (req, res) => {
  try {
    const org = await NGO.findById(req.user.orgId)
      .populate('partnerships.orgId', 'name contactInfo specializations trustScore');

    if (!org) {
      return res.status(404).json({ message: 'Organization not found' });
    }

    res.json({ partners: org.partnerships });
  } catch (error) {
    console.error('Get partners error:', error);
    res.status(500).json({ message: 'Server error fetching partner organizations' });
  }
};

// @desc    Add partner organization
// @route   POST /api/ngo/organization/partners
// @access  Private (Org Admin only)
export const addPartnerOrganization = async (req, res) => {
  try {
    const { partnerId, type = 'informal' } = req.body;

    // Verify partner organization exists
    const partnerOrg = await NGO.findById(partnerId);
    if (!partnerOrg) {
      return res.status(404).json({ message: 'Partner organization not found' });
    }

    const org = await NGO.findById(req.user.orgId);
    
    // Check if partnership already exists
    const existingPartnership = org.partnerships.find(
      p => p.orgId.toString() === partnerId
    );
    
    if (existingPartnership) {
      return res.status(400).json({ message: 'Partnership already exists' });
    }

    // Add partnership
    org.partnerships.push({
      orgId: partnerId,
      type,
      since: new Date()
    });

    await org.save();

    // Also add reciprocal partnership
    partnerOrg.partnerships.push({
      orgId: req.user.orgId,
      type,
      since: new Date()
    });

    await partnerOrg.save();

    res.json({
      message: 'Partnership added successfully',
      partnership: {
        orgId: partnerId,
        name: partnerOrg.name,
        type,
        since: new Date()
      }
    });
  } catch (error) {
    console.error('Add partner error:', error);
    res.status(500).json({ message: 'Server error adding partner organization' });
  }
};