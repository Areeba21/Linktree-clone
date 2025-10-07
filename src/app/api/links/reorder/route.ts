import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import Link from '@/models/Link';
import User from '@/models/User';
import mongoose from 'mongoose';

function getUserIdFromAuth(request: NextRequest): string | null {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  
  const token = authHeader.substring(7);
  const match = token.match(/mock-jwt-token-([^-]+)-/);
  return match ? match[1] : null;
}

export async function PUT(request: NextRequest) {
  try {
    await connectDB();
    
    const userId = getUserIdFromAuth(request);
    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { linkIds } = body;

    if (!Array.isArray(linkIds) || linkIds.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Link IDs array is required' },
        { status: 400 }
      );
    }

    for (const id of linkIds) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return NextResponse.json(
          { success: false, message: `Invalid link ID: ${id}` },
          { status: 400 }
        );
      }
    }

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }

    const userLinks = await Link.find({ 
      _id: { $in: linkIds }, 
      user_id: userId 
    });

    if (userLinks.length !== linkIds.length) {
      return NextResponse.json(
        { success: false, message: 'One or more links not found or do not belong to user' },
        { status: 404 }
      );
    }

    const updatePromises = linkIds.map((linkId, index) => {
      return Link.findByIdAndUpdate(
        linkId,
        { order_index: index + 1, updated_at: new Date() },
        { new: true }
      );
    });

    await Promise.all(updatePromises);

    const reorderedLinks = await Link.find({ user_id: userId })
      .sort({ order_index: 1 });

    return NextResponse.json({
      success: true,
      message: 'Links reordered successfully',
      links: reorderedLinks,
    });

  } catch (error) {
    console.error('Reorder links error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to reorder links' },
      { status: 500 }
    );
  }
}