import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  email: string;
  username: string;
  password_hash?: string; // Optional for OAuth users
  display_name: string;
  bio?: string;
  profile_image?: string;
  theme_settings?: {
    color_scheme?: string;
    font_family?: string;
    custom_colors?: Record<string, string>;
    layout?: string;
  };
  background_image?: string;
  custom_css?: string;
  is_verified: boolean;
  is_premium: boolean;
  social_links?: {
    twitter?: string;
    instagram?: string;
    facebook?: string;
    linkedin?: string;
    youtube?: string;
    tiktok?: string;
    github?: string;
    discord?: string;
  };

  // Email verification
  email_verified: boolean;
  email_verification_token?: string;
  email_verification_expires?: Date;

  // Password reset
  password_reset_token?: string;
  password_reset_expires?: Date;

  // OAuth provider IDs
  google_id?: string;
  github_id?: string;

  // Account linking
  linked_accounts: Array<{
    provider: 'google' | 'github';
    provider_id: string;
    connected_at: Date;
  }>;

  created_at: Date;
  updated_at: Date;
}

const UserSchema = new Schema<IUser>({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30,
  },
  password_hash: {
    type: String,
    required: false, // Not required for OAuth users
  },
  display_name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  },
  bio: {
    type: String,
    maxlength: 500,
    default: '',
  },
  profile_image: {
    type: String,
    default: '',
  },
  theme_settings: {
    color_scheme: {
      type: String,
      default: 'light',
    },
    font_family: {
      type: String,
      default: 'inter',
    },
    custom_colors: {
      type: Schema.Types.Mixed,
      default: {},
    },
    layout: {
      type: String,
      default: 'default',
    },
  },
  background_image: {
    type: String,
    default: '',
  },
  custom_css: {
    type: String,
    default: '',
  },
  is_verified: {
    type: Boolean,
    default: false,
  },
  is_premium: {
    type: Boolean,
    default: false,
  },
  social_links: {
    twitter: {
      type: String,
      default: '',
    },
    instagram: {
      type: String,
      default: '',
    },
    facebook: {
      type: String,
      default: '',
    },
    linkedin: {
      type: String,
      default: '',
    },
    youtube: {
      type: String,
      default: '',
    },
    tiktok: {
      type: String,
      default: '',
    },
    github: {
      type: String,
      default: '',
    },
    discord: {
      type: String,
      default: '',
    },
  },

  // Email verification fields
  email_verified: {
    type: Boolean,
    default: false,
  },
  email_verification_token: {
    type: String,
    sparse: true,
  },
  email_verification_expires: {
    type: Date,
  },

  // Password reset fields
  password_reset_token: {
    type: String,
    sparse: true,
  },
  password_reset_expires: {
    type: Date,
  },

  // OAuth provider fields
  google_id: {
    type: String,
    sparse: true,
  },
  github_id: {
    type: String,
    sparse: true,
  },

  // Account linking
  linked_accounts: [{
    provider: {
      type: String,
      enum: ['google', 'github'],
      required: true,
    },
    provider_id: {
      type: String,
      required: true,
    },
    connected_at: {
      type: Date,
      default: Date.now,
    },
  }],
  created_at: {
    type: Date,
    default: Date.now,
  },
  updated_at: {
    type: Date,
    default: Date.now,
  },
});

// Update the updated_at field before saving
UserSchema.pre('save', function (next) {
  this.updated_at = new Date();
  next();
});

// Additional indexes for performance (only non-duplicate ones)
UserSchema.index({ created_at: -1 }); // For user statistics and sorting
UserSchema.index({ is_verified: 1 }); // For filtering verified users
UserSchema.index({ is_premium: 1 }); // For filtering premium users
UserSchema.index({ email_verified: 1 }); // For filtering verified emails

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);