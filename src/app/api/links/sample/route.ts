import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import Link from '@/models/Link';
import User from '@/models/User';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    // Find the first user to create sample links for
    const user = await User.findOne();
    
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'No users found. Please sign up first.' },
        { status: 400 }
      );
    }

    // Sample links data
    const sampleLinks = [
      {
        user_id: user._id,
        title: "My Portfolio",
        url: "https://example.com",
        order_index: 1,
        is_active: true,
      },
      {
        user_id: user._id,
        title: "GitHub Profile",
        url: "https://github.com",
        order_index: 2,
        is_active: true,
      },
      {
        user_id: user._id,
        title: "LinkedIn",
        url: "https://linkedin.com",
        order_index: 3,
        is_active: true,
      },
      {
        user_id: user._id,
        title: "Twitter",
        url: "https://twitter.com",
        order_index: 4,
        is_active: false,
      }
    ];

    // Insert sample links
    const createdLinks = await Link.insertMany(sampleLinks);

    return NextResponse.json({
      success: true,
      message: `Created ${createdLinks.length} sample links for user: ${user.email}`,
      links: createdLinks,
    });

  } catch (error) {
    console.error('Sample links creation error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create sample links' },
      { status: 500 }
    );
  }
}