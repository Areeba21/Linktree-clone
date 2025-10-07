import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import User from '@/models/User';

export interface AuthenticatedRequest extends NextRequest {
  userId?: string;
  user?: any;
}

export async function requireAuthentication(request: NextRequest): Promise<{ userId: string | null; error: NextResponse | null }> {
  try {
    const authHeader = request.headers.get('authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return {
        userId: null,
        error: NextResponse.json(
          { success: false, error: 'Authentication required. Please provide a valid Bearer token.' },
          { status: 401 }
        )
      };
    }

    const token = authHeader.split(' ')[1];

    // Extract userId from mock token format: mock-jwt-token-{userId}-{timestamp}
    const tokenParts = token.split('-');
    if (tokenParts.length < 4 || !tokenParts[3]) {
      return {
        userId: null,
        error: NextResponse.json(
          { success: false, error: 'Invalid token format.' },
          { status: 401 }
        )
      };
    }

    const userId = tokenParts[3];
    return { userId, error: null };
  } catch (error) {
    return {
      userId: null,
      error: NextResponse.json(
        { success: false, error: 'Authentication failed.' },
        { status: 401 }
      )
    };
  }
}

export async function requirePremium(request: NextRequest): Promise<{ user: any | null; error: NextResponse | null }> {
  try {
    await connectDB();

    // First check authentication
    const { userId, error } = await requireAuthentication(request);
    if (error) {
      return { user: null, error };
    }

    // Get user and check premium status
    const user = await User.findById(userId);
    if (!user) {
      return {
        user: null,
        error: NextResponse.json(
          { success: false, error: 'User not found.' },
          { status: 404 }
        )
      };
    }

    if (!user.is_premium) {
      return {
        user: null,
        error: NextResponse.json(
          {
            success: false,
            error: 'Premium subscription required to access this feature.',
            feature_type: 'premium',
            upgrade_required: true
          },
          { status: 403 }
        )
      };
    }

    return { user, error: null };
  } catch (error) {
    console.error('Premium middleware error:', error);
    return {
      user: null,
      error: NextResponse.json(
        { success: false, error: 'Failed to verify premium status.' },
        { status: 500 }
      )
    };
  }
}

export async function getAuthenticatedUser(request: NextRequest): Promise<{ user: any | null; error: NextResponse | null }> {
  try {
    await connectDB();

    const { userId, error } = await requireAuthentication(request);
    if (error) {
      return { user: null, error };
    }

    const user = await User.findById(userId);
    if (!user) {
      return {
        user: null,
        error: NextResponse.json(
          { success: false, error: 'User not found.' },
          { status: 404 }
        )
      };
    }

    return { user, error: null };
  } catch (error) {
    console.error('Auth middleware error:', error);
    return {
      user: null,
      error: NextResponse.json(
        { success: false, error: 'Authentication failed.' },
        { status: 500 }
      )
    };
  }
}