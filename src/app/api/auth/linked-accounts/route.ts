import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import User from '@/models/User';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'User ID is required' },
        { status: 400 }
      );
    }

    // Find the user
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }

    // Prepare account status response
    const accountStatus = {
      hasPassword: !!(user.password_hash && user.password_hash.length > 0),
      google: {
        linked: !!user.google_id,
        id: user.google_id || null,
      },
      github: {
        linked: !!user.github_id,
        id: user.github_id || null,
      },
      linked_accounts: user.linked_accounts.map(account => ({
        provider: account.provider,
        connected_at: account.connected_at,
      })),
    };

    return NextResponse.json({
      success: true,
      accounts: accountStatus,
    });

  } catch (error) {
    console.error('Get linked accounts error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to get linked accounts' },
      { status: 500 }
    );
  }
}