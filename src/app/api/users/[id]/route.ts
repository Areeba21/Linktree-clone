import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import User from '@/models/User';
import mongoose from 'mongoose';

// Auth functions inline to avoid import issues
async function validateToken(request: NextRequest) {
  try {
    const authHeader = request.headers.get('Authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }

    const token = authHeader.substring(7); // Remove "Bearer " prefix

    // Validate mock token format
    if (!token.startsWith('mock-jwt-token-')) {
      return null;
    }

    // Extract user ID from token
    const tokenParts = token.split('-');
    if (tokenParts.length < 4) {
      return null;
    }

    const userId = tokenParts[3]; // mock-jwt-token-{userId}-{timestamp}

    if (!userId) {
      return null;
    }

    // Connect to database and find user
    await connectDB();
    const user = await User.findById(userId).select('-password_hash');

    if (!user) {
      return null;
    }

    return {
      id: user._id.toString(),
      email: user.email,
      username: user.username,
      display_name: user.display_name,
    };

  } catch (error) {
    console.error('Token validation error:', error);
    return null;
  }
}

async function requireAuth(request: NextRequest) {
  const user = await validateToken(request);

  if (!user) {
    return NextResponse.json(
      {
        success: false,
        error: 'Authentication required. Please provide a valid Bearer token.',
      },
      { status: 401 }
    );
  }

  return user;
}

function canAccessUser(authenticatedUserId: string, targetUserId: string): boolean {
  return authenticatedUserId === targetUserId;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Await params before using
    const resolvedParams = await params;

    // Require authentication
    const authResult = await requireAuth(request);
    if ('error' in authResult) {
      return authResult; // Return auth error response
    }

    await connectDB();

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(resolvedParams.id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid user ID format' },
        { status: 400 }
      );
    }

    // Check if user can access this resource (self-only)
    if (!canAccessUser(authResult.id, resolvedParams.id)) {
      return NextResponse.json(
        { success: false, error: 'Access denied. You can only access your own profile.' },
        { status: 403 }
      );
    }

    const user = await User.findById(resolvedParams.id).select('-password_hash');

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch user' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Await params before using
    const resolvedParams = await params;

    // Require authentication
    const authResult = await requireAuth(request);
    if ('error' in authResult) {
      return authResult; // Return auth error response
    }

    await connectDB();

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(resolvedParams.id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid user ID format' },
        { status: 400 }
      );
    }

    // Check if user can access this resource (self-only)
    if (!canAccessUser(authResult.id, resolvedParams.id)) {
      return NextResponse.json(
        { success: false, error: 'Access denied. You can only update your own profile.' },
        { status: 403 }
      );
    }

    const body = await request.json();

    // Remove fields that shouldn't be updated via this endpoint
    const { _id, created_at, ...updateData } = body;

    const user = await User.findByIdAndUpdate(
      resolvedParams.id,
      { ...updateData, updated_at: new Date() },
      { new: true, runValidators: true }
    ).select('-password_hash');

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'User updated successfully',
      user
    });
  } catch (error) {
    console.error('Update user error:', error);

    if (error.code === 11000) {
      // Duplicate key error
      const field = Object.keys(error.keyPattern)[0];
      return NextResponse.json(
        { success: false, error: `${field} already exists` },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to update user' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Await params before using
    const resolvedParams = await params;

    // Require authentication
    const authResult = await requireAuth(request);
    if ('error' in authResult) {
      return authResult; // Return auth error response
    }

    await connectDB();

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(resolvedParams.id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid user ID format' },
        { status: 400 }
      );
    }

    // Check if user can access this resource (self-only)
    if (!canAccessUser(authResult.id, resolvedParams.id)) {
      return NextResponse.json(
        { success: false, error: 'Access denied. You can only delete your own account.' },
        { status: 403 }
      );
    }

    const user = await User.findByIdAndDelete(resolvedParams.id).select('-password_hash');

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'User deleted successfully',
      user
    });
  } catch (error) {
    console.error('Delete user error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete user' },
      { status: 500 }
    );
  }
} 