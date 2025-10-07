import { NextRequest, NextResponse } from 'next/server';
import QRCode from 'qrcode';
import connectDB from '@/lib/database';
import User from '@/models/User';
import { rateLimits, corsHandler, setSecurityHeaders } from '@/lib/security';
import { asyncHandler, createError } from '@/lib/errors';

export const GET = asyncHandler(async (request: NextRequest, { params }: { params: { username: string } }) => {
  // Handle CORS
  const corsResponse = corsHandler(request);
  if (corsResponse) return corsResponse;

  // Rate limiting for QR generation
  const rateLimitResponse = rateLimits.general(request);
  if (rateLimitResponse) return rateLimitResponse;

  await connectDB();

  const { username } = params;

  if (!username) {
    throw createError.validation('Username is required');
  }

  // Find user by username
  const user = await User.findOne({
    username: username.toLowerCase(),
    is_verified: true
  }).select('username display_name is_premium');

  if (!user) {
    throw createError.notFound('User profile');
  }

  // Get URL parameters for customization
  const url = new URL(request.url);
  const format = url.searchParams.get('format') || 'png';
  const size = parseInt(url.searchParams.get('size') || '256');
  const margin = parseInt(url.searchParams.get('margin') || '4');
  const color = url.searchParams.get('color') || '#000000';
  const backgroundColor = url.searchParams.get('bg') || '#ffffff';

  // Validate parameters
  if (!['png', 'svg'].includes(format)) {
    throw createError.validation('Format must be png or svg');
  }

  if (size < 64 || size > 1024) {
    throw createError.validation('Size must be between 64 and 1024 pixels');
  }

  if (margin < 0 || margin > 10) {
    throw createError.validation('Margin must be between 0 and 10');
  }

  // Generate profile URL
  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
  const profileUrl = `${baseUrl}/${username}`;

  try {
    // QR Code options
    const qrOptions = {
      type: format as 'png' | 'svg',
      width: size,
      margin: margin,
      color: {
        dark: color,
        light: backgroundColor,
      },
      errorCorrectionLevel: 'M' as const,
    };

    let qrCodeData: string;
    let contentType: string;

    if (format === 'svg') {
      qrCodeData = await QRCode.toString(profileUrl, {
        ...qrOptions,
        type: 'svg',
      });
      contentType = 'image/svg+xml';
    } else {
      qrCodeData = await QRCode.toDataURL(profileUrl, qrOptions);
      // Convert data URL to buffer
      const base64Data = qrCodeData.replace(/^data:image\/png;base64,/, '');
      const buffer = Buffer.from(base64Data, 'base64');

      const response = new NextResponse(buffer, {
        headers: {
          'Content-Type': 'image/png',
          'Content-Length': buffer.length.toString(),
          'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
          'X-Generated-For': username,
        },
      });

      return setSecurityHeaders(response);
    }

    const response = new NextResponse(qrCodeData, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
        'X-Generated-For': username,
      },
    });

    return setSecurityHeaders(response);

  } catch (error) {
    console.error('QR code generation error:', error);
    throw createError.internal('Failed to generate QR code');
  }
});

export const OPTIONS = async (request: NextRequest) => {
  const response = new NextResponse(null, { status: 200 });
  return setSecurityHeaders(response);
};