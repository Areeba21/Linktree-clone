import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import User from '@/models/User';

export interface AuthenticatedUser {
  id: string;
  email: string;
  username: string;
  display_name: string;
}

/**
 * Extract and validate mock JWT token from Authorization header
 * Token format: "mock-jwt-token-{userId}-{timestamp}"
 */
async function validateToken(request: NextRequest): Promise<AuthenticatedUser | null> {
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

/**
 * Middleware to require authentication
 */
export async function requireAuth(request: NextRequest) {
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

/**
 * Check if authenticated user can access the specified user resource
 */
export function canAccessUser(authenticatedUserId: string, targetUserId: string): boolean {
  return authenticatedUserId === targetUserId;
}