import NGOUser from '../models/ngoUserModel.js';
import NGO from '../models/ngoModel.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { 
      id: user._id, 
      email: user.email, 
      role: user.role, 
      orgId: user.orgId,
      orgName: user.orgName 
    },
    process.env.JWT_SECRET || 'fallback-secret',
    { expiresIn: '7d' }
  );
};

// @desc    Register NGO user
// @route   POST /api/ngo/auth/register
// @access  Public (but may require admin approval)
export const registerNGOUser = async (req, res) => {
  try {
    const { name, email, phone, password, role, orgId, skills, certifications } = req.body;

    // Check if user already exists
    const existingUser = await NGOUser.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Verify organization exists
    const org = await NGO.findById(orgId);
    if (!org) {
      return res.status(400).json({ message: 'Organization not found' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = new NGOUser({
      name,
      email,
      phone,
      password: hashedPassword,
      role: role || 'viewer',
      orgId,
      skills: skills || [],
      certifications: certifications || []
    });

    await user.save();

    // Update org volunteer count
    await NGO.findByIdAndUpdate(orgId, {
      $inc: { 'statistics.volunteersCount': 1 }
    });

    // Generate token
    const userWithOrgName = { ...user.toObject(), orgName: org.name };
    const token = generateToken(userWithOrgName);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        orgId: user.orgId,
        orgName: org.name
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// @desc    Login NGO user
// @route   POST /api/ngo/auth/login
// @access  Public
export const loginNGOUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user and populate org info
    const user = await NGOUser.findOne({ email, isActive: true })
      .populate('orgId', 'name operationalStatus');

    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check if organization is active
    if (user.orgId.operationalStatus !== 'active') {
      return res.status(403).json({ message: 'Organization is currently inactive' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const userWithOrgName = { ...user.toObject(), orgName: user.orgId.name };
    const token = generateToken(userWithOrgName);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        orgId: user.orgId._id,
        orgName: user.orgId.name,
        currentStatus: user.currentStatus
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// @desc    Get current user profile
// @route   GET /api/ngo/auth/profile
// @access  Private
export const getNGOUserProfile = async (req, res) => {
  try {
    const user = await NGOUser.findById(req.user.id)
      .select('-password')
      .populate('orgId', 'name contactInfo specializations');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update user profile
// @route   PUT /api/ngo/auth/profile
// @access  Private
export const updateNGOUserProfile = async (req, res) => {
  try {
    const { name, phone, skills, certifications, notificationPreferences, shift } = req.body;

    const user = await NGOUser.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update allowed fields
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (skills) user.skills = skills;
    if (certifications) user.certifications = certifications;
    if (notificationPreferences) user.notificationPreferences = notificationPreferences;
    if (shift) user.shift = shift;

    await user.save();

    res.json({ 
      message: 'Profile updated successfully', 
      user: await NGOUser.findById(user._id).select('-password') 
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update user location
// @route   POST /api/ngo/auth/location
// @access  Private
export const updateUserLocation = async (req, res) => {
  try {
    const { lat, lng } = req.body;

    if (!lat || !lng) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    const user = await NGOUser.findByIdAndUpdate(
      req.user.id,
      {
        lastLocation: {
          lat: parseFloat(lat),
          lng: parseFloat(lng),
          timestamp: new Date()
        }
      },
      { new: true }
    ).select('-password');

    res.json({ 
      message: 'Location updated successfully', 
      location: user.lastLocation 
    });
  } catch (error) {
    console.error('Location update error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update user status
// @route   POST /api/ngo/auth/status
// @access  Private
export const updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!['available', 'en-route', 'busy', 'offline'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const user = await NGOUser.findByIdAndUpdate(
      req.user.id,
      { currentStatus: status },
      { new: true }
    ).select('-password');

    // Broadcast status update to relevant connections
    if (req.app.locals.io) {
      req.app.locals.io.to(`org-${user.orgId}`).emit('volunteerStatusUpdate', {
        userId: user._id,
        name: user.name,
        status: status,
        timestamp: new Date()
      });
    }

    res.json({ 
      message: 'Status updated successfully', 
      status: user.currentStatus 
    });
  } catch (error) {
    console.error('Status update error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Change password
// @route   POST /api/ngo/auth/change-password
// @access  Private
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await NGOUser.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Password change error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Logout user (client-side token removal)
// @route   POST /api/ngo/auth/logout
// @access  Private
export const logoutNGOUser = async (req, res) => {
  try {
    // Update user status to offline
    await NGOUser.findByIdAndUpdate(req.user.id, {
      currentStatus: 'offline'
    });

    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};