import mongoose from "mongoose";

const ngoSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String },
  contactInfo: {
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String },
    website: { type: String }
  },
  coverageArea: {
    type: { type: String, enum: ['Polygon'], default: 'Polygon' },
   coordinates: {
  type: [[[Number]]],   // <── FIXED: triple array
  required: true
}

  },
  headquarters: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    address: { type: String }
  },
  specializations: [{ 
    type: String,
    enum: ['medical', 'search-rescue', 'food-distribution', 'shelter', 'logistics', 'communications', 'disaster-assessment', 'evacuation']
  }],
  inventory: [{
    itemType: { 
      type: String, 
      enum: ['medical-kit', 'search-equipment', 'vehicle', 'communication-device', 'shelter-supplies', 'food-supplies', 'water-supplies', 'generator', 'other'],
      required: true 
    },
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 0 },
    available: { type: Number, required: true, min: 0 },
    description: { type: String },
    condition: { type: String, enum: ['excellent', 'good', 'fair', 'needs-repair'], default: 'good' },
    lastMaintenance: { type: Date },
    cost: { type: Number }, // For resource costing
    supplier: { type: String }
  }],
  activeProjects: [{ type: String }],
  trustScore: { type: Number, default: 0, min: 0, max: 100 },
  verification: {
    isVerified: { type: Boolean, default: false },
    verifiedBy: { type: String }, // Government agency or verification body
    verificationDate: { type: Date },
    documents: [{ type: String }] // URLs to verification documents
  },
  operationalStatus: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active'
  },
  partnerships: [{
    orgId: { type: mongoose.Schema.Types.ObjectId, ref: 'NGO' },
    type: { type: String, enum: ['formal', 'informal', 'temporary'] },
    since: { type: Date, default: Date.now }
  }],
  statistics: {
    totalRequests: { type: Number, default: 0 },
    resolvedRequests: { type: Number, default: 0 },
    averageResponseTime: { type: Number, default: 0 }, // in minutes
    volunteersCount: { type: Number, default: 0 }
  },
  settings: {
    autoAssignRequests: { type: Boolean, default: false },
    notificationSettings: {
      newRequests: { type: Boolean, default: true },
      urgentRequests: { type: Boolean, default: true },
      completedTasks: { type: Boolean, default: true }
    }
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Index for geospatial queries
ngoSchema.index({ "headquarters.lat": 1, "headquarters.lng": 1 });
ngoSchema.index({ coverageArea: '2dsphere' });
ngoSchema.index({ specializations: 1 });
ngoSchema.index({ operationalStatus: 1 });

export default mongoose.model("NGO", ngoSchema);