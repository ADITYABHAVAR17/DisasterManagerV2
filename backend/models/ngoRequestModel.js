import mongoose from "mongoose";

const ngoRequestSchema = new mongoose.Schema({
  // Request identification
  requestId: { type: String, unique: true }, // Custom ID format
  sourceType: { 
    type: String, 
    enum: ['web', 'sms', 'call', 'mobile-app', 'api'], 
    required: true 
  },
  
  // Reporter information
  reporter: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String },
    isRegistered: { type: Boolean, default: false }
  },
  
  // Request details
  type: {
    type: String,
    required: true,
    enum: ['medical', 'rescue', 'food', 'shelter', 'water', 'evacuation', 'search', 'logistics', 'assessment', 'other']
  },
  subType: { type: String }, // More specific categorization
  priority: {
    type: String,
    required: true,
    enum: ['immediate', 'high', 'medium', 'low'],
    default: 'medium'
  },
  urgency: {
    type: String,
    required: true,
    enum: ['life-threatening', 'urgent', 'standard', 'routine'],
    default: 'standard'
  },
  
  // Location information
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    address: { type: String },
    landmark: { type: String },
    accessInstructions: { type: String } // How to reach the location
  },
  
  // Detailed information
  description: { type: String, required: true },
  affectedCount: { type: Number, default: 1, min: 1 },
  witnessCount: { type: Number, default: 1, min: 0 },
  specialNeeds: [{ type: String }], // Elderly, children, disabled, etc.
  
  // Media and attachments
  media: [{
    type: { type: String, enum: ['photo', 'video', 'audio', 'document'] },
    url: { type: String, required: true },
    description: { type: String },
    uploadedAt: { type: Date, default: Date.now }
  }],
  
  // Status and assignment
  status: {
    type: String,
    enum: ['new', 'triaged', 'assigned', 'en-route', 'in-progress', 'resolved', 'closed', 'cancelled', 'transferred'],
    default: 'new'
  },
  
  // Assignment information
  assignment: {
    assignedOrg: { type: mongoose.Schema.Types.ObjectId, ref: 'NGO' },
    assignedVolunteers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'NGOUser' }],
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'NGOUser' },
    assignedAt: { type: Date },
    expectedArrival: { type: Date },
    actualArrival: { type: Date },
    requiredEquipment: [{ type: String }],
    estimatedDuration: { type: Number }, // in minutes
    notes: { type: String }
  },
  
  // Validation and verification
  validation: {
    isValidated: { type: Boolean, default: false },
    validatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'NGOUser' },
    validatedAt: { type: Date },
    validationNotes: { type: String },
    flaggedIssues: [{ type: String }]
  },
  
  // Tags and categorization
  tags: [{ type: String }],
  categories: [{ type: String }],
  riskLevel: { 
    type: String, 
    enum: ['very-low', 'low', 'medium', 'high', 'very-high'], 
    default: 'medium' 
  },
  
  // Collaboration
  partnerOrgs: [{
    orgId: { type: mongoose.Schema.Types.ObjectId, ref: 'NGO' },
    role: { type: String, enum: ['lead', 'support', 'observer'] },
    addedAt: { type: Date, default: Date.now },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'NGOUser' }
  }],
  
  // Resolution
  resolution: {
    resolvedAt: { type: Date },
    resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'NGOUser' },
    outcome: { 
      type: String, 
      enum: ['successful', 'partial', 'unsuccessful', 'duplicate', 'false-alarm'] 
    },
    resourcesUsed: [{
      itemType: { type: String },
      quantity: { type: Number },
      cost: { type: Number }
    }],
    beneficiariesServed: { type: Number, default: 0 },
    followUpRequired: { type: Boolean, default: false },
    followUpDate: { type: Date },
    finalReport: { type: String },
    photos: [{ type: String }], // URLs to completion photos
    feedback: {
      rating: { type: Number, min: 1, max: 5 },
      comments: { type: String },
      providedBy: { type: String } // phone or name
    }
  },
  
  // Activity log (audit trail)
  activityLog: [{
    action: { type: String, required: true },
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'NGOUser', required: true },
    timestamp: { type: Date, default: Date.now },
    details: { type: String },
    previousValue: { type: String },
    newValue: { type: String },
    ipAddress: { type: String },
    userAgent: { type: String }
  }],
  
  // Communication log
  communications: [{
    type: { type: String, enum: ['call', 'sms', 'email', 'chat', 'radio'] },
    direction: { type: String, enum: ['inbound', 'outbound'] },
    content: { type: String },
    timestamp: { type: Date, default: Date.now },
    from: { type: String },
    to: { type: String },
    duration: { type: Number }, // for calls, in seconds
    successful: { type: Boolean, default: true }
  }],
  
  // Timestamps
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  escalatedAt: { type: Date },
  closedAt: { type: Date }
  
}, { 
  timestamps: true,
  // Add version key for optimistic concurrency control
  versionKey: 'version'
});

// Indexes for performance
ngoRequestSchema.index({ "location.lat": 1, "location.lng": 1 });
ngoRequestSchema.index({ status: 1, priority: 1 });
ngoRequestSchema.index({ type: 1, status: 1 });
ngoRequestSchema.index({ createdAt: -1 });
ngoRequestSchema.index({ "assignment.assignedOrg": 1, status: 1 });
ngoRequestSchema.index({ urgency: 1, createdAt: -1 });
ngoRequestSchema.index({ requestId: 1 });

// Pre-save middleware to generate requestId
ngoRequestSchema.pre('save', function(next) {
  if (this.isNew && !this.requestId) {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    this.requestId = `REQ-${timestamp}-${random}`.toUpperCase();
  }
  this.updatedAt = new Date();
  next();
});

// Methods
ngoRequestSchema.methods.addActivity = function(action, performedBy, details = '', metadata = {}) {
  this.activityLog.push({
    action,
    performedBy,
    details,
    ipAddress: metadata.ipAddress,
    userAgent: metadata.userAgent,
    timestamp: new Date()
  });
};

ngoRequestSchema.methods.updateStatus = function(newStatus, performedBy, details = '', metadata = {}) {
  const oldStatus = this.status;
  this.status = newStatus;
  this.addActivity(`Status changed from ${oldStatus} to ${newStatus}`, performedBy, details, metadata);
  
  if (newStatus === 'resolved') {
    this.resolution.resolvedAt = new Date();
    this.resolution.resolvedBy = performedBy;
  }
};

export default mongoose.model("NGORequest", ngoRequestSchema);