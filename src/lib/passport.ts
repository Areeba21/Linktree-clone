import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import { Strategy as LocalStrategy } from 'passport-local';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import connectDB from '@/lib/database';
import User from '@/models/User';

// Passport serialization
passport.serializeUser((user: any, done) => {
  done(null, user._id || user.id);
});

passport.deserializeUser(async (id: string, done) => {
  try {
    await connectDB();
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

// Local Strategy (Email/Password)
passport.use(new LocalStrategy(
  {
    usernameField: 'email',
    passwordField: 'password',
  },
  async (email: string, password: string, done) => {
    try {
      await connectDB();
      const user = await User.findOne({ email: email.toLowerCase() });
      
      if (!user) {
        return done(null, false, { message: 'Invalid email or password' });
      }

      if (!user.password_hash) {
        return done(null, false, { message: 'Invalid email or password' });
      }

      const isValidPassword = await bcrypt.compare(password, user.password_hash);
      
      if (!isValidPassword) {
        return done(null, false, { message: 'Invalid email or password' });
      }

      if (!user.email_verified) {
        return done(null, false, { message: 'Please verify your email before logging in' });
      }

      return done(null, user);
    } catch (error) {
      return done(error);
    }
  }
));

// Google OAuth Strategy
passport.use(new GoogleStrategy(
  {
    clientID: process.env.GOOGLE_CLIENT_ID!,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    callbackURL: process.env.GOOGLE_REDIRECT_URI!,
  },
  async (accessToken: string, refreshToken: string, profile: any, done) => {
    try {
      await connectDB();
      
      // Check if user already exists with Google ID
      let user = await User.findOne({ google_id: profile.id });
      
      if (!user) {
        // Check if user exists with same email
        const existingUser = await User.findOne({ email: profile.emails[0].value.toLowerCase() });
        
        if (existingUser) {
          // Link Google account to existing user
          existingUser.google_id = profile.id;
          existingUser.email_verified = true; // Google users are pre-verified
          if (profile.photos[0]?.value && !existingUser.profile_image) {
            existingUser.profile_image = profile.photos[0].value;
          }
          existingUser.linked_accounts.push({
            provider: 'google',
            provider_id: profile.id,
            connected_at: new Date(),
          });
          await existingUser.save();
          return done(null, existingUser);
        }
        
        // Create new user
        user = new User({
          email: profile.emails[0].value.toLowerCase(),
          username: profile.emails[0].value.split('@')[0] + '_' + Date.now(),
          display_name: profile.displayName,
          google_id: profile.id,
          email_verified: true, // Google users are pre-verified
          profile_image: profile.photos[0]?.value || '',
          linked_accounts: [{
            provider: 'google',
            provider_id: profile.id,
            connected_at: new Date(),
          }],
        });
        await user.save();
      }

      return done(null, user);
    } catch (error) {
      return done(error);
    }
  }
));

// GitHub OAuth Strategy
passport.use(new GitHubStrategy(
  {
    clientID: process.env.GITHUB_CLIENT_ID!,
    clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    callbackURL: process.env.GITHUB_REDIRECT_URI!,
  },
  async (accessToken: string, refreshToken: string, profile: any, done) => {
    try {
      await connectDB();
      
      // Check if user already exists with GitHub ID
      let user = await User.findOne({ github_id: profile.id });
      
      if (!user) {
        // Check if user exists with same email
        const email = profile.emails?.[0]?.value || `github_${profile.id}@github.local`;
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        
        if (existingUser) {
          // Link GitHub account to existing user
          existingUser.github_id = profile.id;
          existingUser.email_verified = true; // GitHub users are pre-verified
          if (profile.photos[0]?.value && !existingUser.profile_image) {
            existingUser.profile_image = profile.photos[0].value;
          }
          existingUser.linked_accounts.push({
            provider: 'github',
            provider_id: profile.id,
            connected_at: new Date(),
          });
          await existingUser.save();
          return done(null, existingUser);
        }
        
        // Create new user
        user = new User({
          email: email.toLowerCase(),
          username: profile.username + '_' + Date.now(),
          display_name: profile.displayName || profile.username,
          github_id: profile.id,
          email_verified: true, // GitHub users are pre-verified
          profile_image: profile.photos[0]?.value || '',
          linked_accounts: [{
            provider: 'github',
            provider_id: profile.id,
            connected_at: new Date(),
          }],
        });
        await user.save();
      }

      return done(null, user);
    } catch (error) {
      return done(error);
    }
  }
));


export default passport; 