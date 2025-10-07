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

// Bulk operations: update, delete, activate, deactivate, categorize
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
    const { operation, link_ids, data } = body;

    if (!operation || !Array.isArray(link_ids) || link_ids.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Operation and link_ids are required' },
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

    // Verify all links belong to the user
    const existingLinks = await Link.find({
      _id: { $in: validIds },
      user_id: userId
    });

    if (existingLinks.length !== validIds.length) {
      return NextResponse.json(
        { success: false, message: 'Some links do not exist or do not belong to you' },
        { status: 404 }
      );
    }

    let updateData: any = {};
    let result;

    switch (operation) {
      case 'activate':
        updateData = { is_active: true };
        break;

      case 'deactivate':
        updateData = { is_active: false };
        break;

      case 'delete':
        result = await Link.deleteMany({
          _id: { $in: validIds },
          user_id: userId
        });
        return NextResponse.json({
          success: true,
          message: `${result.deletedCount} links deleted successfully`,
          affected_count: result.deletedCount
        });

      case 'categorize':
        if (!data?.category) {
          return NextResponse.json(
            { success: false, message: 'Category is required for categorize operation' },
            { status: 400 }
          );
        }
        updateData = { category: data.category.trim() };
        break;

      case 'add_tags':
        if (!data?.tags || !Array.isArray(data.tags)) {
          return NextResponse.json(
            { success: false, message: 'Tags array is required for add_tags operation' },
            { status: 400 }
          );
        }
        result = await Link.updateMany(
          { _id: { $in: validIds }, user_id: userId },
          { $addToSet: { tags: { $each: data.tags.map((tag: string) => tag.trim()) } } }
        );
        return NextResponse.json({
          success: true,
          message: `Tags added to ${result.modifiedCount} links`,
          affected_count: result.modifiedCount
        });

      case 'remove_tags':
        if (!data?.tags || !Array.isArray(data.tags)) {
          return NextResponse.json(
            { success: false, message: 'Tags array is required for remove_tags operation' },
            { status: 400 }
          );
        }
        result = await Link.updateMany(
          { _id: { $in: validIds }, user_id: userId },
          { $pullAll: { tags: data.tags.map((tag: string) => tag.trim()) } }
        );
        return NextResponse.json({
          success: true,
          message: `Tags removed from ${result.modifiedCount} links`,
          affected_count: result.modifiedCount
        });

      case 'schedule':
        if (!data?.scheduled_start || !data?.scheduled_end) {
          return NextResponse.json(
            { success: false, message: 'Both scheduled_start and scheduled_end are required' },
            { status: 400 }
          );
        }
        updateData = {
          scheduled_start: new Date(data.scheduled_start),
          scheduled_end: new Date(data.scheduled_end),
          is_scheduled: true
        };
        break;

      case 'unschedule':
        updateData = {
          scheduled_start: null,
          scheduled_end: null,
          is_scheduled: false
        };
        break;

      case 'update':
        if (!data) {
          return NextResponse.json(
            { success: false, message: 'Data object is required for update operation' },
            { status: 400 }
          );
        }
        // Only allow certain fields to be bulk updated
        const allowedFields = ['title', 'url', 'description', 'category', 'is_active'];
        updateData = {};
        for (const field of allowedFields) {
          if (data[field] !== undefined) {
            updateData[field] = data[field];
          }
        }
        break;

      default:
        return NextResponse.json(
          { success: false, message: 'Invalid operation. Supported operations: activate, deactivate, delete, categorize, add_tags, remove_tags, schedule, unschedule, update' },
          { status: 400 }
        );
    }

    // Perform the update operation
    if (Object.keys(updateData).length > 0) {
      result = await Link.updateMany(
        { _id: { $in: validIds }, user_id: userId },
        { $set: updateData }
      );

      return NextResponse.json({
        success: true,
        message: `${result.modifiedCount} links updated successfully`,
        operation,
        affected_count: result.modifiedCount,
        requested_count: validIds.length
      });
    }

  } catch (error) {
    console.error('Bulk operation error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to perform bulk operation' },
      { status: 500 }
    );
  }
}

// Get summary statistics for bulk operations UI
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

    // Get statistics about user's links
    const stats = await Link.aggregate([
      { $match: { user_id: new mongoose.Types.ObjectId(userId) } },
      {
        $group: {
          _id: null,
          total_links: { $sum: 1 },
          active_links: {
            $sum: {
              $cond: [{ $eq: ['$is_active', true] }, 1, 0]
            }
          },
          scheduled_links: {
            $sum: {
              $cond: [{ $eq: ['$is_scheduled', true] }, 1, 0]
            }
          },
          categories: { $addToSet: '$category' },
          all_tags: { $push: '$tags' }
        }
      }
    ]);

    // Get unique categories and tags
    const categories = await Link.distinct('category', { user_id: userId, category: { $ne: null } });
    const tags = await Link.distinct('tags', { user_id: userId });

    const result = stats.length > 0 ? stats[0] : {
      total_links: 0,
      active_links: 0,
      scheduled_links: 0
    };

    return NextResponse.json({
      success: true,
      stats: {
        total_links: result.total_links,
        active_links: result.active_links,
        inactive_links: result.total_links - result.active_links,
        scheduled_links: result.scheduled_links,
        unscheduled_links: result.total_links - result.scheduled_links,
        categories: categories.filter(Boolean),
        tags: tags.filter(Boolean)
      }
    });

  } catch (error) {
    console.error('Get bulk stats error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch bulk operation statistics' },
      { status: 500 }
    );
  }
}