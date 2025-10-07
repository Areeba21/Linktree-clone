import { NextRequest, NextResponse } from 'next/server';
import { requirePremium } from '@/lib/premiumMiddleware';

export async function GET(request: NextRequest) {
  try {
    // Verify premium subscription
    const { user, error } = await requirePremium(request);
    if (error) return error;

    return NextResponse.json({
      success: true,
      message: 'Welcome to Premium Features!',
      user: {
        id: user._id,
        username: user.username,
        display_name: user.display_name,
        email: user.email,
        is_premium: user.is_premium,
        premium_since: user.updated_at // This could be enhanced with a dedicated premium_since field
      },
      features: {
        qr_code_generation: {
          endpoint: '/api/premium/qr-code',
          description: 'Generate custom QR codes with various formatting options',
          methods: ['GET', 'POST'],
          status: 'available'
        },
        file_upload: {
          endpoint: '/api/premium/upload',
          description: 'Upload and manage profile pictures and background images',
          sub_endpoints: {
            profile: '/api/premium/upload/profile',
            background: '/api/premium/upload/background'
          },
          methods: ['GET', 'POST', 'DELETE'],
          status: 'available'
        }
      },
      usage_stats: {
        total_premium_features: 2,
        available_features: 2
      },
      next_steps: [
        'Generate QR codes for your links using /api/premium/qr-code',
        'Upload custom profile and background images using /api/premium/upload/*',
        'Check individual feature documentation by making GET requests to each endpoint'
      ],
      support: {
        documentation: 'Each premium endpoint provides detailed documentation via GET requests',
        contact: 'For premium support, contact our team'
      }
    });

  } catch (error) {
    console.error('Premium info error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to get premium information.' },
      { status: 500 }
    );
  }
}