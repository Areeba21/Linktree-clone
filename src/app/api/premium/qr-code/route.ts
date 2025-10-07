import { NextRequest, NextResponse } from 'next/server';
import QRCode from 'qrcode';
import { requirePremium } from '@/lib/premiumMiddleware';

export async function POST(request: NextRequest) {
  try {
    // Verify premium subscription
    const { user, error } = await requirePremium(request);
    if (error) return error;

    const body = await request.json();
    const {
      data,
      format = 'png',
      size = 200,
      dark_color = '#000000',
      light_color = '#FFFFFF',
      margin = 4,
      quality = 0.92
    } = body;

    // Validation
    if (!data) {
      return NextResponse.json(
        { success: false, error: 'Data parameter is required for QR code generation.' },
        { status: 400 }
      );
    }

    if (typeof data !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Data must be a string.' },
        { status: 400 }
      );
    }

    if (data.length > 2048) {
      return NextResponse.json(
        { success: false, error: 'Data cannot exceed 2048 characters.' },
        { status: 400 }
      );
    }

    // Validate format
    const supportedFormats = ['png', 'svg'];
    if (!supportedFormats.includes(format)) {
      return NextResponse.json(
        { success: false, error: `Unsupported format. Supported formats: ${supportedFormats.join(', ')}` },
        { status: 400 }
      );
    }

    // Validate size
    if (size < 50 || size > 1000) {
      return NextResponse.json(
        { success: false, error: 'Size must be between 50 and 1000 pixels.' },
        { status: 400 }
      );
    }

    // Validate colors (hex format)
    const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    if (!hexColorRegex.test(dark_color) || !hexColorRegex.test(light_color)) {
      return NextResponse.json(
        { success: false, error: 'Colors must be in hex format (e.g., #000000).' },
        { status: 400 }
      );
    }

    // Validate margin
    if (margin < 0 || margin > 10) {
      return NextResponse.json(
        { success: false, error: 'Margin must be between 0 and 10.' },
        { status: 400 }
      );
    }

    // QR code generation options
    const options = {
      width: size,
      margin: margin,
      color: {
        dark: dark_color,
        light: light_color,
      },
      type: format === 'png' ? 'image/png' as const : 'svg' as const,
    };

    let qrCodeResult: string;

    if (format === 'svg') {
      // Generate SVG
      qrCodeResult = await QRCode.toString(data, {
        ...options,
        type: 'svg'
      });
    } else {
      // Generate PNG as data URL
      qrCodeResult = await QRCode.toDataURL(data, {
        ...options,
        quality: quality
      });
    }

    // Log usage for analytics (optional)
    console.log(`QR code generated for user ${user._id}: ${format.toUpperCase()}, ${size}x${size}px`);

    return NextResponse.json({
      success: true,
      message: 'QR code generated successfully',
      qr_code: {
        format: format,
        size: size,
        data: qrCodeResult,
        options: {
          dark_color,
          light_color,
          margin,
          ...(format === 'png' && { quality })
        },
        generated_at: new Date().toISOString(),
        input_data: data.substring(0, 100) + (data.length > 100 ? '...' : '') // Preview of input data
      }
    });

  } catch (error) {
    console.error('QR code generation error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to generate QR code. Please try again.',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      },
      { status: 500 }
    );
  }
}

// GET endpoint to get QR code generation info/limits
export async function GET(request: NextRequest) {
  try {
    // Verify premium subscription
    const { user, error } = await requirePremium(request);
    if (error) return error;

    return NextResponse.json({
      success: true,
      feature: 'QR Code Generation',
      description: 'Generate custom QR codes with various formatting options',
      limits: {
        max_data_length: 2048,
        supported_formats: ['png', 'svg'],
        size_range: {
          min: 50,
          max: 1000
        },
        margin_range: {
          min: 0,
          max: 10
        }
      },
      options: {
        format: 'Format of the QR code (png or svg)',
        size: 'Size in pixels (50-1000)',
        dark_color: 'Dark color in hex format (default: #000000)',
        light_color: 'Light color in hex format (default: #FFFFFF)',
        margin: 'Margin around QR code (0-10)',
        quality: 'Image quality for PNG format (0.1-1.0, default: 0.92)'
      },
      examples: {
        basic: {
          data: 'https://example.com',
          format: 'png',
          size: 200
        },
        custom: {
          data: 'https://mysite.com/profile/username',
          format: 'svg',
          size: 300,
          dark_color: '#1a1a1a',
          light_color: '#ffffff',
          margin: 2
        }
      }
    });

  } catch (error) {
    console.error('QR code info error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to get QR code information.' },
      { status: 500 }
    );
  }
}