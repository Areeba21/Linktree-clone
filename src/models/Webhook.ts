import mongoose, { Document, Schema } from 'mongoose';

export interface IWebhook extends Document {
  user_id: mongoose.Types.ObjectId;
  url: string;
  events: string[];
  is_active: boolean;
  secret_key: string;
  description?: string;
  headers?: Record<string, string>;
  retry_count: number;
  last_triggered_at?: Date;
  last_success_at?: Date;
  last_failure_at?: Date;
  failure_count: number;
  total_deliveries: number;
  successful_deliveries: number;
  created_at: Date;
  updated_at: Date;
}

export interface IWebhookDelivery extends Document {
  webhook_id: mongoose.Types.ObjectId;
  event_type: string;
  payload: Record<string, any>;
  status: 'pending' | 'success' | 'failed' | 'retrying';
  response_status?: number;
  response_body?: string;
  error_message?: string;
  attempts: number;
  delivered_at?: Date;
  created_at: Date;
  next_retry_at?: Date;
}

const WebhookSchema = new Schema<IWebhook>({
  user_id: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  url: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: function(v: string) {
        return /^https?:\/\/.+/.test(v);
      },
      message: 'Webhook URL must be a valid HTTP or HTTPS URL'
    }
  },
  events: [{
    type: String,
    required: true,
    enum: [
      'link.created',
      'link.updated',
      'link.deleted',
      'link.clicked',
      'profile.updated',
      'user.upgraded',
      'user.downgraded',
      'domain.verified',
      'analytics.exported'
    ]
  }],
  is_active: {
    type: Boolean,
    default: true,
    index: true,
  },
  secret_key: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    maxlength: 500,
    trim: true,
  },
  headers: {
    type: Schema.Types.Mixed,
    default: {},
  },
  retry_count: {
    type: Number,
    default: 3,
    min: 0,
    max: 10,
  },
  last_triggered_at: {
    type: Date,
  },
  last_success_at: {
    type: Date,
  },
  last_failure_at: {
    type: Date,
  },
  failure_count: {
    type: Number,
    default: 0,
  },
  total_deliveries: {
    type: Number,
    default: 0,
  },
  successful_deliveries: {
    type: Number,
    default: 0,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
  updated_at: {
    type: Date,
    default: Date.now,
  },
});

const WebhookDeliverySchema = new Schema<IWebhookDelivery>({
  webhook_id: {
    type: Schema.Types.ObjectId,
    ref: 'Webhook',
    required: true,
    index: true,
  },
  event_type: {
    type: String,
    required: true,
    index: true,
  },
  payload: {
    type: Schema.Types.Mixed,
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'success', 'failed', 'retrying'],
    default: 'pending',
    index: true,
  },
  response_status: {
    type: Number,
  },
  response_body: {
    type: String,
    maxlength: 5000,
  },
  error_message: {
    type: String,
    maxlength: 1000,
  },
  attempts: {
    type: Number,
    default: 0,
  },
  delivered_at: {
    type: Date,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
  next_retry_at: {
    type: Date,
  },
});

// Update timestamps
WebhookSchema.pre('save', function (next) {
  this.updated_at = new Date();
  next();
});

// Indexes for efficient queries
WebhookSchema.index({ user_id: 1, is_active: 1 });
WebhookSchema.index({ events: 1, is_active: 1 });
WebhookSchema.index({ last_triggered_at: -1 });

WebhookDeliverySchema.index({ webhook_id: 1, created_at: -1 });
WebhookDeliverySchema.index({ status: 1, next_retry_at: 1 });
WebhookDeliverySchema.index({ event_type: 1, created_at: -1 });

// TTL index for webhook deliveries (keep for 30 days)
WebhookDeliverySchema.index({ created_at: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

// Static methods
WebhookSchema.statics.findActiveWebhooksForEvent = function(userId: string, eventType: string) {
  return this.find({
    user_id: userId,
    is_active: true,
    events: eventType
  });
};

WebhookDeliverySchema.statics.findPendingRetries = function() {
  return this.find({
    status: 'retrying',
    next_retry_at: { $lte: new Date() }
  }).populate('webhook_id');
};

export const Webhook = mongoose.models.Webhook || mongoose.model<IWebhook>('Webhook', WebhookSchema);
export const WebhookDelivery = mongoose.models.WebhookDelivery || mongoose.model<IWebhookDelivery>('WebhookDelivery', WebhookDeliverySchema);

export default Webhook;