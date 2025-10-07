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

// Get all categories and tags used by the user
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

    // Get categories with count
    const categoryStats = await Link.aggregate([
      { $match: { user_id: new mongoose.Types.ObjectId(userId), category: { $exists: true, $ne: null, $ne: "" } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { _id: 0, category: '$_id', count: 1 } }
    ]);

    // Get tags with count
    const tagStats = await Link.aggregate([
      { $match: { user_id: new mongoose.Types.ObjectId(userId) } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { _id: 0, tag: '$_id', count: 1 } }
    ]);

    return NextResponse.json({
      success: true,
      categories: categoryStats,
      tags: tagStats
    });

  } catch (error) {
    console.error('Get categories/tags error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch categories and tags' },
      { status: 500 }
    );
  }
}

// Create or rename a category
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
    const { action, old_name, new_name } = body;

    if (!action) {
      return NextResponse.json(
        { success: false, message: 'Action is required' },
        { status: 400 }
      );
    }

    switch (action) {
      case 'rename_category':
        if (!old_name || !new_name) {
          return NextResponse.json(
            { success: false, message: 'Both old_name and new_name are required' },
            { status: 400 }
          );
        }

        const result = await Link.updateMany(
          { user_id: userId, category: old_name.trim() },
          { $set: { category: new_name.trim() } }
        );

        return NextResponse.json({
          success: true,
          message: `Category renamed. ${result.modifiedCount} links updated.`,
          affected_count: result.modifiedCount
        });

      case 'delete_category':
        if (!old_name) {
          return NextResponse.json(
            { success: false, message: 'Category name is required' },
            { status: 400 }
          );
        }

        const deleteResult = await Link.updateMany(
          { user_id: userId, category: old_name.trim() },
          { $unset: { category: "" } }
        );

        return NextResponse.json({
          success: true,
          message: `Category deleted. ${deleteResult.modifiedCount} links uncategorized.`,
          affected_count: deleteResult.modifiedCount
        });

      default:
        return NextResponse.json(
          { success: false, message: 'Invalid action. Supported actions: rename_category, delete_category' },
          { status: 400 }
        );
    }

  } catch (error) {
    console.error('Category management error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to manage category' },
      { status: 500 }
    );
  }
}