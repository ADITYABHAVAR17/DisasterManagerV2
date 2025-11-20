import jwt from 'jsonwebtoken';
import NGOUser from '../models/ngoUserModel.js';

// Authentication middleware for NGO users
export const authNGOMiddleware = async (req, res, next) => {
  try {
    let token;

    // Check for token in Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
      
      // Get user from token
      const user = await NGOUser.findById(decoded.id)
        .select('-password')
        .populate('orgId', 'name operationalStatus');

      if (!user || !user.isActive) {
        return res.status(401).json({ message: 'User not found or inactive' });
      }

      // Check if organization is still active
      if (user.orgId.operationalStatus !== 'active') {
        return res.status(403).json({ message: 'Organization is currently inactive' });
      }

      req.user = user;
      next();
    } catch (error) {
      console.error('Token verification error:', error);
      return res.status(401).json({ message: 'Token is not valid' });
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ message: 'Server error in authentication' });
  }
};

// Role-based access control middleware
export const checkNGORole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Convert string to array if single role provided
    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: `Access denied. Required roles: ${roles.join(', ')}. Your role: ${req.user.role}` 
      });
    }

    next();
  };
};

// Organization ownership middleware
export const checkOrgOwnership = async (req, res, next) => {
  try {
    const { orgId } = req.params;
    
    if (!orgId) {
      return res.status(400).json({ message: 'Organization ID is required' });
    }

    // Only org-admin can access other org data
    if (req.user.role !== 'org-admin' && req.user.orgId.toString() !== orgId) {
      return res.status(403).json({ message: 'Access denied to this organization data' });
    }

    next();
  } catch (error) {
    console.error('Org ownership check error:', error);
    res.status(500).json({ message: 'Server error in organization access control' });
  }
};

// Emergency access middleware (bypasses some restrictions for emergency situations)
export const emergencyAccessMiddleware = (req, res, next) => {
  const emergencyHeader = req.headers['x-emergency-override'];
  
  if (emergencyHeader === 'true' && req.user.role === 'org-admin') {
    req.emergencyAccess = true;
  }
  
  next();
};