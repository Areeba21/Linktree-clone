import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/database';
import User from '@/models/User';

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';

    // Build search query
    let query: any = {};

    if (search) {
      query = {
        $or: [
          { display_name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { username: { $regex: search, $options: 'i' } }
        ]
      };
    }

    // Get total count for pagination
    const total = await User.countDocuments(query);

    // Get paginated users
    const users = await User.find(query)
      .select('-password_hash') // Exclude password hash from response
      .sort({ created_at: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return NextResponse.json({
      success: true,
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const {
      email,
      username,
      password,
      display_name,
      bio,
      profile_image,
      theme_settings,
      background_image,
      custom_css,
      is_verified = false,
      is_premium = false,
      social_links
    } = body;

    // Validation
    if (!email || !username || !display_name) {
      return NextResponse.json(
        { success: false, error: 'Email, username, and display_name are required' },
        { status: 400 }
      );
    }

    // Password validation (only if provided - not required for OAuth users)
    if (password && password.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 6 characters long' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [
        { email: email.toLowerCase() },
        { username: username.toLowerCase() }
      ]
    });

    if (existingUser) {
      return NextResponse.json(
        { success: false, error: 'User with this email or username already exists' },
        { status: 409 }
      );
    }

    // Hash password if provided
    let hashedPassword;
    if (password) {
      hashedPassword = await bcrypt.hash(password, 12);
    }

    // Create new user
    const newUser = new User({
      email: email.toLowerCase(),
      username: username.toLowerCase(),
      password_hash: hashedPassword,
      display_name,
      bio: bio || '',
      profile_image: profile_image || '',
      theme_settings: theme_settings || {
        color_scheme: 'light',
        font_family: 'inter',
        custom_colors: {},
        layout: 'default'
      },
      background_image: background_image || '',
      custom_css: custom_css || '',
      is_verified,
      is_premium,
      social_links: social_links || {
        twitter: '',
        instagram: '',
        facebook: '',
        linkedin: '',
        youtube: '',
        tiktok: '',
        github: '',
        discord: ''
      }
    });

    await newUser.save();

    // Return user without password hash
    const userResponse = newUser.toObject();
    delete userResponse.password_hash;

    return NextResponse.json({
      success: true,
      message: 'User created successfully',
      user: userResponse
    }, { status: 201 });

  } catch (error) {
    console.error('Create user error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create user' },
      { status: 500 }
    );
  }
} 