import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import connectDB from '@/lib/database';
import User from '@/models/User';
import { sendEmailVerification } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    let body;
    try {
      body = await request.json();
    } catch (jsonError) {
      console.error('Invalid JSON in request body:', jsonError);
      return NextResponse.json(
        { success: false, message: 'Invalid JSON in request body' },
        { status: 400 }
      );
    }

    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { success: false, message: 'Email is required' },
        { status: 400 }
      );
    }

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      // Don't reveal whether user exists or not for security
      return NextResponse.json({
        success: true,
        message: 'If an account with that email exists and is not verified, we have sent a verification email.',
      });
    }

    // Check if already verified
    if (user.email_verified) {
      return NextResponse.json({
        success: false,
        message: 'Email is already verified',
      }, { status: 400 });
    }

    // Generate new verification token
    const verificationToken = uuidv4();
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Update user with new token
    user.email_verification_token = verificationToken;
    user.email_verification_expires = verificationExpires;
    await user.save();

    // Send verification email (only if enabled)
    if (process.env.AUTH_EMAIL_ENABLED === 'true') {
      try {
        await sendEmailVerification(user.email, user.display_name, verificationToken);
      } catch (emailError) {
        console.error('Failed to resend verification email:', emailError);
        return NextResponse.json(
          { success: false, message: 'Failed to send verification email' },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      message: 'If an account with that email exists and is not verified, we have sent a verification email.',
    });

  } catch (error) {
    console.error('Resend verification error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to resend verification email' },
      { status: 500 }
    );
  }
}