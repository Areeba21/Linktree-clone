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

// Get scheduled links with different status filters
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

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'all';

    const now = new Date();
    const baseFilter: any = {
      user_id: userId,
      is_scheduled: true,
      scheduled_start: { $ne: null },
      scheduled_end: { $ne: null }
    };

    let filter = { ...baseFilter };

    // Apply status filters
    switch (status) {
      case 'active':
        // Currently active scheduled links
        filter.$and = [
          { scheduled_start: { $lte: now } },
          { scheduled_end: { $gte: now } }
        ];
        break;

      case 'upcoming':
        // Scheduled to start in the future
        filter.scheduled_start = { $gt: now };
        break;

      case 'expired':
        // Scheduled links that have ended
        filter.scheduled_end = { $lt: now };
        break;

      case 'all':
      default:
        // All scheduled links (filter already set above)
        break;
    }

    const scheduledLinks = await Link.find(filter)
      .sort({ scheduled_start: 1 });

    // Add computed status to each link
    const linksWithStatus = scheduledLinks.map(link => {
      let computedStatus = 'upcoming';
      if (now >= link.scheduled_start && now <= link.scheduled_end) {
        computedStatus = 'active';
      } else if (now > link.scheduled_end) {
        computedStatus = 'expired';
      }

      return {
        ...link.toJSON(),
        computed_status: computedStatus,
        is_currently_active: link.is_active && computedStatus === 'active'
      };
    });

    // Get summary statistics
    const stats = {
      total_scheduled: scheduledLinks.length,
      active: linksWithStatus.filter(link => link.computed_status === 'active').length,
      upcoming: linksWithStatus.filter(link => link.computed_status === 'upcoming').length,
      expired: linksWithStatus.filter(link => link.computed_status === 'expired').length
    };

    return NextResponse.json({
      success: true,
      links: linksWithStatus,
      stats,
      filter_status: status
    });

  } catch (error) {
    console.error('Get scheduled links error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch scheduled links' },
      { status: 500 }
    );
  }
}

// Create a scheduled link or update scheduling for existing links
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

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { action, link_ids, scheduled_start, scheduled_end } = body;

    if (!action) {
      return NextResponse.json(
        { success: false, message: 'Action is required' },
        { status: 400 }
      );
    }

    switch (action) {
      case 'schedule_links':
        if (!link_ids || !Array.isArray(link_ids) || link_ids.length === 0) {
          return NextResponse.json(
            { success: false, message: 'link_ids array is required' },
            { status: 400 }
          );
        }

        if (!scheduled_start || !scheduled_end) {
          return NextResponse.json(
            { success: false, message: 'Both scheduled_start and scheduled_end are required' },
            { status: 400 }
          );
        }

        const startDate = new Date(scheduled_start);
        const endDate = new Date(scheduled_end);

        if (startDate >= endDate) {
          return NextResponse.json(
            { success: false, message: 'Start date must be before end date' },
            { status: 400 }
          );
        }

        if (endDate < new Date()) {
          return NextResponse.json(
            { success: false, message: 'End date cannot be in the past' },
            { status: 400 }
          );
        }

        // Validate link IDs
        const validIds = link_ids.filter(id => mongoose.Types.ObjectId.isValid(id));
        if (validIds.length !== link_ids.length) {
          return NextResponse.json(
            { success: false, message: 'Some link IDs are invalid' },
            { status: 400 }
          );
        }

        const scheduleResult = await Link.updateMany(
          { _id: { $in: validIds }, user_id: userId },
          {
            $set: {
              scheduled_start: startDate,
              scheduled_end: endDate,
              is_scheduled: true
            }
          }
        );

        return NextResponse.json({
          success: true,
          message: `${scheduleResult.modifiedCount} links scheduled successfully`,
          affected_count: scheduleResult.modifiedCount,
          schedule: {
            start: startDate,
            end: endDate
          }
        });

      case 'unschedule_links':
        if (!link_ids || !Array.isArray(link_ids) || link_ids.length === 0) {
          return NextResponse.json(
            { success: false, message: 'link_ids array is required' },
            { status: 400 }
          );
        }

        const unscheduleResult = await Link.updateMany(
          { _id: { $in: link_ids }, user_id: userId },
          {
            $unset: {
              scheduled_start: "",
              scheduled_end: ""
            },
            $set: {
              is_scheduled: false
            }
          }
        );

        return NextResponse.json({
          success: true,
          message: `${unscheduleResult.modifiedCount} links unscheduled successfully`,
          affected_count: unscheduleResult.modifiedCount
        });

      default:
        return NextResponse.json(
          { success: false, message: 'Invalid action. Supported actions: schedule_links, unschedule_links' },
          { status: 400 }
        );
    }

  } catch (error) {
    console.error('Scheduled links management error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to manage scheduled links' },
      { status: 500 }
    );
  }
}