import mongoose from "mongoose";

const ngoUserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  password: { type: String, required: true },
  role: {
    type: String,
    required: true,
    enum: ['org-admin', 'operations-coordinator', 'field-lead', 'data-officer', 'viewer'],
    default: 'viewer'
  },
  orgId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'NGO', 
    required: true 
  },
  skills: [{ type: String }], // For field volunteers
  certifications: [{ type: String }], // Medical, search & rescue, etc.
  currentStatus: {
    type: String,
    enum: ['available', 'en-route', 'busy', 'offline'],
    default: 'offline'
  },
  lastLocation: {
    lat: { type: Number },
    lng: { type: Number },
    timestamp: { type: Date, default: Date.now }
  },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date },
  notificationPreferences: {
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: true },
    push: { type: Boolean, default: true }
  },
  shift: {
    start: { type: String }, // HH:MM format
    end: { type: String },   // HH:MM format
    days: [{ type: String, enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] }]
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Index for geospatial queries on location
ngoUserSchema.index({ "lastLocation.lat": 1, "lastLocation.lng": 1 });
ngoUserSchema.index({ orgId: 1, role: 1 });
ngoUserSchema.index({ currentStatus: 1, orgId: 1 });

export default mongoose.model("NGOUser", ngoUserSchema);