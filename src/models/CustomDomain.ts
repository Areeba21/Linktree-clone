import mongoose, { Document, Schema } from 'mongoose';

export interface ICustomDomain extends Document {
  user_id: mongoose.Types.ObjectId;
  domain: string;
  subdomain?: string; // For subdomain.yourapp.com
  domain_type: 'custom' | 'subdomain';
  is_verified: boolean;
  verification_method: 'cname' | 'txt' | 'dns';
  verification_token: string;
  ssl_status: 'pending' | 'active' | 'failed';
  ssl_issued_at?: Date;
  dns_records: {
    type: 'CNAME' | 'A' | 'TXT';
    name: string;
    value: string;
    ttl?: number;
  }[];
  status: 'pending' | 'active' | 'failed' | 'suspended';
  created_at: Date;
  updated_at: Date;
  verified_at?: Date;
  last_checked_at?: Date;
}

const CustomDomainSchema = new Schema<ICustomDomain>({
  user_id: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  domain: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 253,
  },
  subdomain: {
    type: String,
    lowercase: true,
    trim: true,
    maxlength: 63,
    sparse: true,
  },
  domain_type: {
    type: String,
    enum: ['custom', 'subdomain'],
    required: true,
    index: true,
  },
  is_verified: {
    type: Boolean,
    default: false,
    index: true,
  },
  verification_method: {
    type: String,
    enum: ['cname', 'txt', 'dns'],
    required: true,
  },
  verification_token: {
    type: String,
    required: true,
  },
  ssl_status: {
    type: String,
    enum: ['pending', 'active', 'failed'],
    default: 'pending',
    index: true,
  },
  ssl_issued_at: {
    type: Date,
  },
  dns_records: [{
    type: {
      type: String,
      enum: ['CNAME', 'A', 'TXT'],
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    value: {
      type: String,
      required: true,
    },
    ttl: {
      type: Number,
      default: 3600,
    },
  }],
  status: {
    type: String,
    enum: ['pending', 'active', 'failed', 'suspended'],
    default: 'pending',
    index: true,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
  updated_at: {
    type: Date,
    default: Date.now,
  },
  verified_at: {
    type: Date,
  },
  last_checked_at: {
    type: Date,
  },
});

// Update the updated_at field before saving
CustomDomainSchema.pre('save', function (next) {
  this.updated_at = new Date();
  next();
});

// Indexes for efficient queries
CustomDomainSchema.index({ user_id: 1, status: 1 });
CustomDomainSchema.index({ domain_type: 1, is_verified: 1 });
CustomDomainSchema.index({ ssl_status: 1, last_checked_at: 1 });
CustomDomainSchema.index({ created_at: -1 });

// Ensure only one active domain per user
CustomDomainSchema.index({ user_id: 1, status: 1 }, {
  unique: true,
  partialFilterExpression: { status: 'active' }
});

// Static methods for domain management
CustomDomainSchema.statics.findByDomain = function(domain: string) {
  return this.findOne({
    domain: domain.toLowerCase(),
    status: 'active',
    is_verified: true
  });
};

CustomDomainSchema.statics.findBySubdomain = function(subdomain: string) {
  return this.findOne({
    subdomain: subdomain.toLowerCase(),
    domain_type: 'subdomain',
    status: 'active',
    is_verified: true
  });
};

CustomDomainSchema.statics.isSubdomainAvailable = function(subdomain: string) {
  return this.findOne({
    subdomain: subdomain.toLowerCase(),
    domain_type: 'subdomain'
  }).then(result => !result);
};

export default mongoose.models.CustomDomain || mongoose.model<ICustomDomain>('CustomDomain', CustomDomainSchema);