import mongoose, { Document, Schema } from 'mongoose';

export interface IClickAnalytics extends Document {
  link_id: mongoose.Types.ObjectId;
  clicked_at: Date;
  ip_address: string;
  user_agent: string;
  referrer: string;
  country: string;
  city: string;
  device_type: string;
}

const ClickAnalyticsSchema = new Schema<IClickAnalytics>({
  link_id: {
    type: Schema.Types.ObjectId,
    ref: 'Link',
    required: true,
    index: true,
  },
  clicked_at: {
    type: Date,
    default: Date.now,
    required: true,
  },
  ip_address: {
    type: String,
    required: true,
    maxlength: 45, // IPv6 max length
  },
  user_agent: {
    type: String,
    required: true,
    maxlength: 1000,
  },
  referrer: {
    type: String,
    required: false,
    maxlength: 500,
    default: '',
  },
  country: {
    type: String,
    required: true,
    maxlength: 100,
    index: true,
    default: 'Unknown',
  },
  city: {
    type: String,
    required: true,
    maxlength: 100,
    index: true,
    default: 'Unknown',
  },
  device_type: {
    type: String,
    required: true,
    enum: ['desktop', 'mobile', 'tablet', 'unknown'],
    default: 'unknown',
    index: true,
  },
}, {
  timestamps: false, // We use our own clicked_at field
  collection: 'advanced_analytics'
});

// Essential indexes for analytics queries
ClickAnalyticsSchema.index({ link_id: 1, clicked_at: -1 }); // Core analytics queries
ClickAnalyticsSchema.index({ link_id: 1, country: 1, clicked_at: -1 }); // Geographic analytics
ClickAnalyticsSchema.index({ link_id: 1, device_type: 1, clicked_at: -1 }); // Device analytics
ClickAnalyticsSchema.index({ clicked_at: -1 }); // Time-based queries
ClickAnalyticsSchema.index({ country: 1, clicked_at: -1 }); // Country analytics
ClickAnalyticsSchema.index({ city: 1, clicked_at: -1 }); // City analytics
ClickAnalyticsSchema.index({ device_type: 1, clicked_at: -1 }); // Device analytics
ClickAnalyticsSchema.index({ ip_address: 1, clicked_at: -1 }); // Rate limiting

// TTL Index - automatically delete records older than 2 years
ClickAnalyticsSchema.index({ clicked_at: 1 }, { expireAfterSeconds: 63072000 }); // 2 years in seconds

// Static methods for analytics queries
ClickAnalyticsSchema.statics.getClicksByDateRange = function(linkId: string, startDate: Date, endDate: Date) {
  return this.find({
    link_id: linkId,
    clicked_at: { $gte: startDate, $lte: endDate }
  }).sort({ clicked_at: -1 });
};

ClickAnalyticsSchema.statics.getTopCountries = function(linkId: string, limit: number = 10) {
  return this.aggregate([
    { $match: { link_id: new mongoose.Types.ObjectId(linkId) } },
    { $group: { _id: '$country', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: limit },
    { $project: { country: '$_id', count: 1, _id: 0 } }
  ]);
};

ClickAnalyticsSchema.statics.getDeviceStats = function(linkId: string) {
  return this.aggregate([
    { $match: { link_id: new mongoose.Types.ObjectId(linkId) } },
    { $group: { _id: '$device_type', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $project: { device_type: '$_id', count: 1, _id: 0 } }
  ]);
};

ClickAnalyticsSchema.statics.getCityStats = function(linkId: string, limit: number = 10) {
  return this.aggregate([
    { $match: { link_id: new mongoose.Types.ObjectId(linkId) } },
    { $group: { _id: { country: '$country', city: '$city' }, count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: limit },
    { $project: { country: '$_id.country', city: '$_id.city', count: 1, _id: 0 } }
  ]);
};

export default mongoose.models.ClickAnalytics || mongoose.model<IClickAnalytics>('ClickAnalytics', ClickAnalyticsSchema);