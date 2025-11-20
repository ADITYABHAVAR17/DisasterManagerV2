import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChatUser',
    required: [true, 'Sender is required']
  },
  content: {
    type: String,
    required: [true, 'Message content is required'],
    trim: true,
    maxlength: [1000, 'Message cannot exceed 1000 characters']
  },
  messageType: {
    type: String,
    enum: ['text', 'image', 'file', 'emergency', 'system'],
    default: 'text'
  },
  room: {
    type: String,
    default: 'general',
    enum: ['general', 'emergency', 'volunteers', 'ngos', 'admins']
  },
  isEmergency: {
    type: Boolean,
    default: false
  },
  attachments: [{
    filename: String,
    originalName: String,
    url: String,
    fileType: String,
    size: Number
  }],
  mentions: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ChatUser'
    },
    username: String
  }],
  reactions: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ChatUser'
    },
    emoji: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  readBy: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ChatUser'
    },
    readAt: {
      type: Date,
      default: Date.now
    }
  }],
  isEdited: {
    type: Boolean,
    default: false
  },
  editedAt: Date,
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: Date,
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal'
  }
}, {
  timestamps: true
});

// Indexes for better query performance
chatMessageSchema.index({ room: 1, createdAt: -1 });
chatMessageSchema.index({ sender: 1, createdAt: -1 });
chatMessageSchema.index({ isEmergency: 1, createdAt: -1 });
chatMessageSchema.index({ 'mentions.user': 1 });

// Pre-populate sender information
chatMessageSchema.pre(/^find/, function(next) {
  this.populate({
    path: 'sender',
    select: 'username role firstName lastName organization profilePicture isOnline'
  });
  next();
});

// Static method to get recent messages for a room
chatMessageSchema.statics.getRecentMessages = function(room = 'general', limit = 50) {
  return this.find({ 
    room, 
    isDeleted: false 
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('sender', 'username role firstName lastName organization profilePicture isOnline')
    .populate('mentions.user', 'username')
    .populate('reactions.user', 'username');
};

// Static method to get emergency messages
chatMessageSchema.statics.getEmergencyMessages = function(limit = 20) {
  return this.find({ 
    isEmergency: true, 
    isDeleted: false 
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('sender', 'username role firstName lastName organization profilePicture isOnline');
};

// Method to mark message as read by user
chatMessageSchema.methods.markAsRead = function(userId) {
  const existingRead = this.readBy.find(read => read.user.toString() === userId.toString());
  if (!existingRead) {
    this.readBy.push({ user: userId });
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to add reaction
chatMessageSchema.methods.addReaction = function(userId, emoji) {
  const existingReaction = this.reactions.find(
    reaction => reaction.user.toString() === userId.toString()
  );
  
  if (existingReaction) {
    existingReaction.emoji = emoji;
    existingReaction.timestamp = new Date();
  } else {
    this.reactions.push({ user: userId, emoji });
  }
  
  return this.save();
};

// Method to remove reaction
chatMessageSchema.methods.removeReaction = function(userId) {
  this.reactions = this.reactions.filter(
    reaction => reaction.user.toString() !== userId.toString()
  );
  return this.save();
};

// Virtual for message age
chatMessageSchema.virtual('messageAge').get(function() {
  return Date.now() - this.createdAt.getTime();
});

export default mongoose.model('ChatMessage', chatMessageSchema);