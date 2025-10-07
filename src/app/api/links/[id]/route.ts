import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import Link from '@/models/Link';
import User from '@/models/User';
import mongoose from 'mongoose';
import { LinkValidator } from '@/lib/linkValidation';

function getUserIdFromAuth(request: NextRequest): string | null {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  
  const token = authHeader.substring(7);
  const match = token.match(/mock-jwt-token-([^-]+)-/);
  return match ? match[1] : null;
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    
    const userId = getUserIdFromAuth(request);
    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required' },
        { status: 401 }
      );
    }

    const { id } = params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid link ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const {
      title,
      url,
      is_active,
      description,
      thumbnail,
      category,
      scheduled_at,
      clicks_count
    } = body;

    // Validate URL if provided
    let normalizedUrl = url;
    if (url) {
      normalizedUrl = LinkValidator.normalizeUrl(url);
      if (!LinkValidator.isValidUrl(normalizedUrl)) {
        return NextResponse.json(
          { success: false, message: 'Invalid URL format' },
          { status: 400 }
        );
      }
    }

    // Validate scheduled_at date if provided
    if (scheduled_at) {
      const scheduledDate = new Date(scheduled_at);
      if (isNaN(scheduledDate.getTime())) {
        return NextResponse.json(
          { success: false, message: 'Invalid scheduled_at date format' },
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

    const link = await Link.findOne({ _id: id, user_id: userId });
    if (!link) {
      return NextResponse.json(
        { success: false, message: 'Link not found' },
        { status: 404 }
      );
    }

    // Update link fields (only update provided fields)
    if (title !== undefined) {
      link.title = title.trim();
    }

    if (url !== undefined) {
      link.url = normalizedUrl;
    }

    if (typeof is_active === 'boolean') {
      link.is_active = is_active;
    }

    if (description !== undefined) {
      link.description = description?.trim() || undefined;
    }

    if (thumbnail !== undefined) {
      link.thumbnail = thumbnail?.trim() || undefined;
    }

    if (category !== undefined) {
      link.category = category?.trim() || undefined;
    }

    if (scheduled_at !== undefined) {
      link.scheduled_at = scheduled_at ? new Date(scheduled_at) : undefined;
    }

    if (typeof clicks_count === 'number') {
      link.clicks_count = clicks_count;
    }

    await link.save();

    return NextResponse.json({
      success: true,
      message: 'Link updated successfully',
      link,
    });

  } catch (error) {
    console.error('Update link error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update link' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    
    const userId = getUserIdFromAuth(request);
    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required' },
        { status: 401 }
      );
    }

    const { id } = params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid link ID' },
        { status: 400 }
      );
    }

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }

    const link = await Link.findOneAndDelete({ _id: id, user_id: userId });
    if (!link) {
      return NextResponse.json(
        { success: false, message: 'Link not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Link deleted successfully',
    });

  } catch (error) {
    console.error('Delete link error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete link' },
      { status: 500 }
    );
  }
}