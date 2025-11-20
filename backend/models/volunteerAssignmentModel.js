import mongoose from "mongoose";

const volunteerAssignmentSchema = new mongoose.Schema({
  requestId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'NGORequest', 
    required: true 
  },
  volunteerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'NGOUser', 
    required: true 
  },
  orgId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'NGO', 
    required: true 
  },
  assignedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'NGOUser', 
    required: true 
  },
  role: {
    type: String,
    enum: ['lead', 'support', 'observer', 'specialist'],
    default: 'support'
  },
  status: {
    type: String,
    enum: ['assigned', 'accepted', 'declined', 'en-route', 'arrived', 'completed', 'cancelled'],
    default: 'assigned'
  },
  priority: {
    type: String,
    enum: ['immediate', 'high', 'medium', 'low'],
    required: true
  },
  estimatedDuration: { type: Number }, // in minutes
  actualDuration: { type: Number }, // in minutes
  expectedArrival: { type: Date },
  actualArrival: { type: Date },
  departure: { type: Date },
  requiredSkills: [{ type: String }],
  equipmentAssigned: [{
    itemType: { type: String },
    name: { type: String },
    quantity: { type: Number },
    serialNumber: { type: String }
  }],
  instructions: { type: String },
  safetyBriefing: {
    completed: { type: Boolean, default: false },
    completedAt: { type: Date },
    completedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'NGOUser' },
    notes: { type: String }
  },
  checkIns: [{
    timestamp: { type: Date, default: Date.now },
    location: {
      lat: { type: Number },
      lng: { type: Number }
    },
    status: { type: String },
    notes: { type: String },
    emergencyFlag: { type: Boolean, default: false }
  }],
  completion: {
    completedAt: { type: Date },
    outcome: { 
      type: String, 
      enum: ['successful', 'partial', 'unsuccessful', 'aborted'] 
    },
    notes: { type: String },
    photos: [{ type: String }],
    resourcesUsed: [{
      itemType: { type: String },
      quantity: { type: Number }
    }],
    followUpRequired: { type: Boolean, default: false }
  },
  feedback: {
    volunteerRating: { type: Number, min: 1, max: 5 },
    volunteerComments: { type: String },
    coordinatorRating: { type: Number, min: 1, max: 5 },
    coordinatorComments: { type: String }
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Indexes
volunteerAssignmentSchema.index({ requestId: 1, volunteerId: 1 });
volunteerAssignmentSchema.index({ volunteerId: 1, status: 1 });
volunteerAssignmentSchema.index({ orgId: 1, status: 1 });
volunteerAssignmentSchema.index({ createdAt: -1 });

export default mongoose.model("VolunteerAssignment", volunteerAssignmentSchema);