import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import connectDB from '@/lib/database';
import User from '@/models/User';
import { sendEmailVerification } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const { email, password, name } = await request.json();

    // Validation
    if (!email || !password || !name) {
      return NextResponse.json(
        { success: false, message: 'Email, password, and name are required' },
        { status: 400 }
      );
    }

    // Email validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const trimmedEmail = email.trim();

    if (trimmedEmail !== email) {
      return NextResponse.json(
        { success: false, message: 'Email cannot contain leading or trailing spaces' },
        { status: 400 }
      );
    }

    if (email.includes(' ')) {
      return NextResponse.json(
        { success: false, message: 'Email cannot contain spaces' },
        { status: 400 }
      );
    }

    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid email address' },
        { status: 400 }
      );
    }

    if (email.length > 254) {
      return NextResponse.json(
        { success: false, message: 'Email address is too long' },
        { status: 400 }
      );
    }

    // Password validation
    if (password.length < 8) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 8 characters long' },
        { status: 400 }
      );
    }

    if (password.length > 128) {
      return NextResponse.json(
        { success: false, message: 'Password cannot exceed 128 characters' },
        { status: 400 }
      );
    }

    if (!/(?=.*[a-z])/.test(password)) {
      return NextResponse.json(
        { success: false, message: 'Password must contain at least one lowercase letter' },
        { status: 400 }
      );
    }

    if (!/(?=.*[A-Z])/.test(password)) {
      return NextResponse.json(
        { success: false, message: 'Password must contain at least one uppercase letter' },
        { status: 400 }
      );
    }

    if (!/(?=.*\d)/.test(password)) {
      return NextResponse.json(
        { success: false, message: 'Password must contain at least one number' },
        { status: 400 }
      );
    }

    if (!/(?=.*[!@#$%^&*(),.?":{}|<>])/.test(password)) {
      return NextResponse.json(
        { success: false, message: 'Password must contain at least one special character' },
        { status: 400 }
      );
    }

    // Name validation
    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      return NextResponse.json(
        { success: false, message: 'Name must be at least 2 characters long' },
        { status: 400 }
      );
    }

    if (trimmedName.length > 50) {
      return NextResponse.json(
        { success: false, message: 'Name cannot exceed 50 characters' },
        { status: 400 }
      );
    }

    if (!/^[a-zA-Z\s'-]+$/.test(trimmedName)) {
      return NextResponse.json(
        { success: false, message: 'Name can only contain letters, spaces, hyphens, and apostrophes' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: 'User with this email already exists' },
        { status: 409 }
      );
    }

    // Generate unique username from email
    let baseUsername = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '');

    // Ensure username meets minimum requirements
    if (baseUsername.length < 3) {
      baseUsername = `user${Date.now().toString().slice(-6)}`;
    }

    // Limit base username length
    if (baseUsername.length > 20) {
      baseUsername = baseUsername.substring(0, 20);
    }

    // Ensure username doesn't start with a number
    if (/^[0-9]/.test(baseUsername)) {
      baseUsername = `u${baseUsername}`;
    }

    let username = baseUsername;
    let counter = 1;

    // Check if username exists and generate unique one
    while (await User.findOne({ username })) {
      const suffix = counter.toString();
      const maxBaseLength = 25 - suffix.length; // Keep total under 30 chars
      const truncatedBase = baseUsername.substring(0, maxBaseLength);
      username = `${truncatedBase}${counter}`;
      counter++;

      // Prevent infinite loop
      if (counter > 9999) {
        username = `user${Date.now()}${Math.floor(Math.random() * 1000)}`;
        break;
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Generate email verification token
    const verificationToken = uuidv4();
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Create user
    const user = new User({
      email: email.toLowerCase().trim(),
      username,
      password_hash: hashedPassword,
      display_name: trimmedName,
      bio: '',
      email_verified: process.env.AUTH_EMAIL_ENABLED !== 'true', // Auto-verify if email verification disabled
      email_verification_token: process.env.AUTH_EMAIL_ENABLED === 'true' ? verificationToken : undefined,
      email_verification_expires: process.env.AUTH_EMAIL_ENABLED === 'true' ? verificationExpires : undefined,
    });

    await user.save();

    // Send verification email (only if enabled)
    if (process.env.AUTH_EMAIL_ENABLED === 'true') {
      try {
        await sendEmailVerification(user.email, user.display_name, verificationToken);
      } catch (emailError) {
        console.error('Failed to send verification email:', emailError);
        // Don't fail the registration, just log the error
        // User can request resend later
      }
    }

    // Return user without password
    const userResponse = {
      id: user._id,
      email: user.email,
      username: user.username,
      display_name: user.display_name,
      bio: user.bio,
      email_verified: user.email_verified,
      created_at: user.created_at,
      updated_at: user.updated_at,
    };

    return NextResponse.json({
      success: true,
      message: 'Account created successfully! Please check your email to verify your account.',
      user: userResponse,
    });

  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
} 