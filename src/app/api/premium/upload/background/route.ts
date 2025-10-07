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
        { success: false, error: 'No file provided. Please select a background image to upload.' },
        { status: 400 }
      );
    }

    // Background image specific options (larger size limit)
    const uploadOptions: FileUploadOptions = {
      maxSize: 5 * 1024 * 1024, // 5MB for background images
      allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
      quality: 0.85
    };

    // Upload file
    const uploadResult = await fileUploadService.uploadFile(file, user._id.toString(), 'background', uploadOptions);

    if (!uploadResult.success) {
      return NextResponse.json(
        { success: false, error: uploadResult.error },
        { status: 400 }
      );
    }

    // Delete old background image if it exists
    if (user.background_image) {
      const oldFilename = fileUploadService.extractFilename(user.background_image);
      if (oldFilename) {
        await fileUploadService.deleteFile(oldFilename, 'background');
      }
    }

    // Update user's background image in database
    await connectDB();
    await User.findByIdAndUpdate(user._id, {
      background_image: uploadResult.url
    });

    return NextResponse.json({
      success: true,
      message: 'Background image uploaded successfully',
      upload: {
        url: uploadResult.url,
        filename: uploadResult.filename,
        size: uploadResult.size,
        type: 'background',
        uploaded_at: new Date().toISOString()
      },
      user: {
        id: user._id,
        background_image: uploadResult.url
      }
    });

  } catch (error) {
    console.error('Background image upload error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to upload background image. Please try again.',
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

    if (!user.background_image) {
      return NextResponse.json(
        { success: false, error: 'No background image to delete.' },
        { status: 400 }
      );
    }

    // Extract filename and delete file
    const filename = fileUploadService.extractFilename(user.background_image);
    if (filename) {
      await fileUploadService.deleteFile(filename, 'background');
    }

    // Update user in database
    await connectDB();
    await User.findByIdAndUpdate(user._id, {
      background_image: ''
    });

    return NextResponse.json({
      success: true,
      message: 'Background image deleted successfully',
      user: {
        id: user._id,
        background_image: ''
      }
    });

  } catch (error) {
    console.error('Background image deletion error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete background image.' },
      { status: 500 }
    );
  }
}