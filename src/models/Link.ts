import mongoose, { Document, Schema } from 'mongoose';

export interface ILink extends Document {
  user_id: mongoose.Types.ObjectId;
  title: string;
  url: string;
  order_index: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
  description?: string;
  thumbnail?: string;
  category?: string;
  scheduled_at?: Date;
  clicks_count: number;
}

const LinkSchema = new Schema<ILink>({
  user_id: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  },
  url: {
    type: String,
    required: true,
    trim: true,
  },
  order_index: {
    type: Number,
    required: true,
    default: 0,
  },
  is_active: {
    type: Boolean,
    default: true,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
  updated_at: {
    type: Date,
    default: Date.now,
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500,
  },
  thumbnail: {
    type: String,
    trim: true,
  },
  category: {
    type: String,
    trim: true,
    maxlength: 50,
  },
  scheduled_at: {
    type: Date,
  },
  clicks_count: {
    type: Number,
    default: 0,
  },
});

// Update the updated_at field before saving
LinkSchema.pre('save', function (next) {
  this.updated_at = new Date();
  next();
});

// Indexes for efficient queries
LinkSchema.index({ user_id: 1, order_index: 1 }); // For ordered link retrieval
LinkSchema.index({ user_id: 1, is_active: 1 }); // For active links filtering
LinkSchema.index({ user_id: 1, is_active: 1, order_index: 1 }); // Compound index for public profiles
LinkSchema.index({ created_at: -1 }); // For analytics and statistics
LinkSchema.index({ user_id: 1, category: 1 }); // For category filtering
LinkSchema.index({ scheduled_at: 1 }); // For scheduled links
LinkSchema.index({ clicks_count: -1 }); // For popular links

export default mongoose.models.Link || mongoose.model<ILink>('Link', LinkSchema);