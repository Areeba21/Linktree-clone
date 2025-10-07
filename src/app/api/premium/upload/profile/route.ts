import { NextRequest, NextResponse } from 'next/server';
import { requirePremium } from '@/lib/premiumMiddleware';
import { fileUploadService, FileUploadOptions } from '@/lib/fileUpload';
import connectDB from '@/lib/database';
import User from '@/models/User';

export async function POST(request: NextRequest) {
  try {
    // Verify premium subscription
    const { user, error } = await requirePremium(request);
    if (error) return error;

    // Parse form data
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided. Please select a profile image to upload.' },
        { status: 400 }
      );
    }

    // Profile image specific options
    const uploadOptions: FileUploadOptions = {
      maxSize: 2 * 1024 * 1024, // 2MB for profile images
      allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
      quality: 0.9
    };

    // Upload file
    const uploadResult = await fileUploadService.uploadFile(file, user._id.toString(), 'profile', uploadOptions);

    if (!uploadResult.success) {
      return NextResponse.json(
        { success: false, error: uploadResult.error },
        { status: 400 }
      );
    }

    // Delete old profile image if it exists
    if (user.profile_image) {
      const oldFilename = fileUploadService.extractFilename(user.profile_image);
      if (oldFilename) {
        await fileUploadService.deleteFile(oldFilename, 'profile');
      }
    }

    // Update user's profile image in database
    await connectDB();
    await User.findByIdAndUpdate(user._id, {
      profile_image: uploadResult.url
    });

    return NextResponse.json({
      success: true,
      message: 'Profile image uploaded successfully',
      upload: {
        url: uploadResult.url,
        filename: uploadResult.filename,
        size: uploadResult.size,
        type: 'profile',
        uploaded_at: new Date().toISOString()
      },
      user: {
        id: user._id,
        profile_image: uploadResult.url
      }
    });

  } catch (error) {
    console.error('Profile image upload error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to upload profile image. Please try again.',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    // Verify premium subscription
    const { user, error } = await requirePremium(request);
    if (error) return error;

    if (!user.profile_image) {
      return NextResponse.json(
        { success: false, error: 'No profile image to delete.' },
        { status: 400 }
      );
    }

    // Extract filename and delete file
    const filename = fileUploadService.extractFilename(user.profile_image);
    if (filename) {
      await fileUploadService.deleteFile(filename, 'profile');
    }

    // Update user in database
    await connectDB();
    await User.findByIdAndUpdate(user._id, {
      profile_image: ''
    });

    return NextResponse.json({
      success: true,
      message: 'Profile image deleted successfully',
      user: {
        id: user._id,
        profile_image: ''
      }
    });

  } catch (error) {
    console.error('Profile image deletion error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete profile image.' },
      { status: 500 }
    );
  }
}