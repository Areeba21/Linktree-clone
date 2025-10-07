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

    // Upload options for background images (larger size allowed)
    const uploadOptions = {
      maxSize: 10 * 1024 * 1024, // 10MB for backgrounds
      allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
      quality: 0.9
    };

    // Upload the file
    const uploadResult = await fileUploadService.uploadFile(
      file,
      user._id.toString(),
      'background',
      uploadOptions
    );

    if (!uploadResult.success) {
      throw createError.validation(uploadResult.error || 'Upload failed');
    }

    // Delete old background image if exists
    if (user.background_image) {
      const oldFilename = fileUploadService.extractFilename(user.background_image);
      if (oldFilename) {
        await fileUploadService.deleteFile(oldFilename, 'background');
      }
    }

    // Update user background image
    user.background_image = uploadResult.url;
    await user.save();

    const response = NextResponse.json({
      success: true,
      message: 'Background image uploaded successfully',
      data: {
        url: uploadResult.url,
        filename: uploadResult.filename,
        size: uploadResult.size
      }
    });

    return setSecurityHeaders(response);

  } catch (error) {
    console.error('Background image upload error:', error);
    if (error instanceof Error && error.message.includes('validation')) {
      throw error;
    }
    throw createError.internal('Failed to upload background image');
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
    if (!user.background_image) {
      throw createError.validation('No background image to delete');
    }

    // Extract filename from URL
    const filename = fileUploadService.extractFilename(user.background_image);
    if (filename) {
      await fileUploadService.deleteFile(filename, 'background');
    }

    // Remove background image from user
    user.background_image = '';
    await user.save();

    const response = NextResponse.json({
      success: true,
      message: 'Background image deleted successfully'
    });

    return setSecurityHeaders(response);

  } catch (error) {
    console.error('Background image deletion error:', error);
    throw createError.internal('Failed to delete background image');
  }
});

export const OPTIONS = async (request: NextRequest) => {
  const response = new NextResponse(null, { status: 200 });
  return setSecurityHeaders(response);
};