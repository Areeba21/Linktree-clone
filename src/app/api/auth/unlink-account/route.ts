import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import User from '@/models/User';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const body = await request.json();
    const { userId, provider } = body;

    if (!userId || !provider) {
      return NextResponse.json(
        { success: false, message: 'User ID and provider are required' },
        { status: 400 }
      );
    }

    if (!['google', 'github'].includes(provider)) {
      return NextResponse.json(
        { success: false, message: 'Invalid provider. Must be google or github' },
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

    // Check if user has a password or other linked accounts
    // Prevent unlinking if it's the only authentication method
    const hasPassword = user.password_hash && user.password_hash.length > 0;
    const otherLinkedAccounts = user.linked_accounts.filter(
      account => account.provider !== provider
    );

    if (!hasPassword && otherLinkedAccounts.length === 0) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Cannot unlink account. Please set a password or link another account first.' 
        },
        { status: 400 }
      );
    }

    // Check if this provider is actually linked
    const isLinked = user.linked_accounts.some(account => account.provider === provider);
    if (!isLinked) {
      return NextResponse.json(
        { success: false, message: `${provider} account is not linked` },
        { status: 400 }
      );
    }

    // Unlink the account
    const providerField = `${provider}_id`;
    user[providerField] = undefined;
    user.linked_accounts = user.linked_accounts.filter(
      account => account.provider !== provider
    );

    await user.save();

    return NextResponse.json({
      success: true,
      message: `${provider} account unlinked successfully`,
      linked_accounts: user.linked_accounts,
    });

  } catch (error) {
    console.error('Unlink account error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to unlink account' },
      { status: 500 }
    );
  }
}