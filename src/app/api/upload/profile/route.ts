import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import User from '@/models/User';
import { fileUploadService } from '@/lib/fileUpload';
import { requirePremium } from '@/lib/premiumMiddleware';
import { rateLimits, corsHandler, setSecurityHeaders } from '@/lib/security';
import { asyncHandler, createError } from '@/lib/errors';

export const POST = asyncHandler(async (request: NextRequest) => {
  // Handle CORS
  const corsResponse = corsHandler(request);
  if (corsResponse) return corsResponse;

  // Rate limiting for uploads
  const rateLimitResponse = rateLimits.general(request);
  if (rateLimitResponse) return rateLimitResponse;

  // Require premium authentication
  const { user, error } = await requirePremium(request);
  if (error) return error;

  await connectDB();

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      throw createError.validation('No file provided');
    }

    // Upload options for profile images
    const uploadOptions = {
      maxSize: 5 * 1024 * 1024, // 5MB
      allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
      quality: 0.85
    };

    // Upload the file
    const uploadResult = await fileUploadService.uploadFile(
      file,
      user._id.toString(),
      'profile',
      uploadOptions
    );

    if (!uploadResult.success) {
      throw createError.validation(uploadResult.error || 'Upload failed');
    }

    // Delete old profile image if exists
    if (user.profile_image) {
      const oldFilename = fileUploadService.extractFilename(user.profile_image);
      if (oldFilename) {
        await fileUploadService.deleteFile(oldFilename, 'profile');
      }
    }

    // Update user profile image
    user.profile_image = uploadResult.url;
    await user.save();

    const response = NextResponse.json({
      success: true,
      message: 'Profile image uploaded successfully',
      data: {
        url: uploadResult.url,
        filename: uploadResult.filename,
        size: uploadResult.size
      }
    });

    return setSecurityHeaders(response);

  } catch (error) {
    console.error('Profile image upload error:', error);
    if (error instanceof Error && error.message.includes('validation')) {
      throw error;
    }
    throw createError.internal('Failed to upload profile image');
  }
});

export const DELETE = asyncHandler(async (request: NextRequest) => {
  // Handle CORS
  const corsResponse = corsHandler(request);
  if (corsResponse) return corsResponse;

  // Rate limiting
  const rateLimitResponse = rateLimits.general(request);
  if (rateLimitResponse) return rateLimitResponse;

  // Require premium authentication
  const { user, error } = await requirePremium(request);
  if (error) return error;

  await connectDB();

  try {
    if (!user.profile_image) {
      throw createError.validation('No profile image to delete');
    }

    // Extract filename from URL
    const filename = fileUploadService.extractFilename(user.profile_image);
    if (filename) {
      await fileUploadService.deleteFile(filename, 'profile');
    }

    // Remove profile image from user
    user.profile_image = '';
    await user.save();

    const response = NextResponse.json({
      success: true,
      message: 'Profile image deleted successfully'
    });

    return setSecurityHeaders(response);

  } catch (error) {
    console.error('Profile image deletion error:', error);
    throw createError.internal('Failed to delete profile image');
  }
});

export const OPTIONS = async (request: NextRequest) => {
  const response = new NextResponse(null, { status: 200 });
  return setSecurityHeaders(response);
};