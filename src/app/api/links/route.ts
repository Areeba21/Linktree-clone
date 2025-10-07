import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import Link from '@/models/Link';
import User from '@/models/User';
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

export async function POST(request: NextRequest) {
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
    const {
      title,
      url,
      description,
      thumbnail,
      category,
      scheduled_at
    } = body;

    if (!title || !url) {
      return NextResponse.json(
        { success: false, message: 'Title and URL are required' },
        { status: 400 }
      );
    }

    // Normalize and validate URL
    const normalizedUrl = LinkValidator.normalizeUrl(url);
    if (!LinkValidator.isValidUrl(normalizedUrl)) {
      return NextResponse.json(
        { success: false, message: 'Invalid URL format' },
        { status: 400 }
      );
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

    const maxOrderIndex = await Link.findOne({ user_id: userId })
      .sort({ order_index: -1 })
      .select('order_index');

    const nextOrderIndex = maxOrderIndex ? maxOrderIndex.order_index + 1 : 1;

    const newLink = new Link({
      user_id: userId,
      title: title.trim(),
      url: normalizedUrl,
      order_index: nextOrderIndex,
      is_active: true,
      description: description?.trim() || undefined,
      thumbnail: thumbnail?.trim() || undefined,
      category: category?.trim() || undefined,
      scheduled_at: scheduled_at ? new Date(scheduled_at) : undefined,
      clicks_count: 0,
    });

    await newLink.save();

    return NextResponse.json({
      success: true,
      message: 'Link created successfully',
      link: newLink,
    }, { status: 201 });

  } catch (error) {
    console.error('Create link error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create link' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const userId = getUserIdFromAuth(request);
    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required' },
        { status: 401 }
      );
    }

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }

    // Parse query parameters for filtering
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const active_only = searchParams.get('active_only') === 'true';

    // Build filter query
    const filter: any = { user_id: userId };

    if (category) {
      filter.category = category;
    }

    if (active_only) {
      filter.is_active = true;
    }

    const links = await Link.find(filter)
      .sort({ order_index: 1 });

    return NextResponse.json({
      success: true,
      links,
      filters: {
        category,
        active_only
      }
    });

  } catch (error) {
    console.error('Get links error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch links' },
      { status: 500 }
    );
  }
}