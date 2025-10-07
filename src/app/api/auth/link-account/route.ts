import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import User from '@/models/User';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const body = await request.json();
    const { userId, provider, providerId } = body;

    if (!userId || !provider || !providerId) {
      return NextResponse.json(
        { success: false, message: 'User ID, provider, and provider ID are required' },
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

    // Check if this provider account is already linked to another user
    const providerField = `${provider}_id`;
    const existingUser = await User.findOne({ [providerField]: providerId });
    
    if (existingUser && existingUser._id.toString() !== userId) {
      return NextResponse.json(
        { success: false, message: `This ${provider} account is already linked to another user` },
        { status: 409 }
      );
    }

    // Check if this provider is already linked to this user
    const isAlreadyLinked = user.linked_accounts.some(
      account => account.provider === provider && account.provider_id === providerId
    );

    if (isAlreadyLinked) {
      return NextResponse.json(
        { success: false, message: `${provider} account is already linked` },
        { status: 409 }
      );
    }

    // Link the account
    user[providerField] = providerId;
    user.linked_accounts.push({
      provider: provider as 'google' | 'github',
      provider_id: providerId,
      connected_at: new Date(),
    });

    await user.save();

    return NextResponse.json({
      success: true,
      message: `${provider} account linked successfully`,
      linked_accounts: user.linked_accounts,
    });

  } catch (error) {
    console.error('Link account error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to link account' },
      { status: 500 }
    );
  }
}