import { NextRequest, NextResponse } from 'next/server';
import { requirePremium } from '@/lib/premiumMiddleware';

export async function GET(request: NextRequest) {
  try {
    // Verify premium subscription
    const { user, error } = await requirePremium(request);
    if (error) return error;

    return NextResponse.json({
      success: true,
      feature: 'File Upload System',
      description: 'Upload and manage profile pictures and background images',
      endpoints: {
        profile_image: {
          url: '/api/premium/upload/profile',
          methods: ['POST', 'DELETE'],
          max_size: '2MB',
          supported_formats: ['JPEG', 'JPG', 'PNG', 'WebP'],
          description: 'Upload or delete profile image'
        },
        background_image: {
          url: '/api/premium/upload/background',
          methods: ['POST', 'DELETE'],
          max_size: '5MB',
          supported_formats: ['JPEG', 'JPG', 'PNG', 'WebP'],
          description: 'Upload or delete background image'
        }
      },
      current_images: {
        profile_image: user.profile_image || null,
        background_image: user.background_image || null
      },
      upload_guidelines: {
        profile_image: {
          recommended_size: '400x400px',
          aspect_ratio: '1:1 (square)',
          max_file_size: '2MB',
          note: 'Will be displayed as a circular avatar'
        },
        background_image: {
          recommended_size: '1920x1080px or higher',
          aspect_ratio: '16:9 or similar',
          max_file_size: '5MB',
          note: 'Will be used as page background'
        }
      },
      security_features: [
        'File type validation using magic bytes',
        'Size limits enforced',
        'Automatic cleanup of old images',
        'Premium-only access',
        'Unique filename generation'
      ]
    });

  } catch (error) {
    console.error('Upload info error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to get upload information.' },
      { status: 500 }
    );
  }
}