import { NextRequest, NextResponse } from 'next/server';
import { LinkValidator } from '@/lib/linkValidation';

function getUserIdFromAuth(request: NextRequest): string | null {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.substring(7);
  const match = token.match(/mock-jwt-token-([^-]+)-/);
  return match ? match[1] : null;
}

// Fetch metadata for a given URL
export async function POST(request: NextRequest) {
  try {
    const userId = getUserIdFromAuth(request);
    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { url } = body;

    if (!url) {
      return NextResponse.json(
        { success: false, message: 'URL is required' },
        { status: 400 }
      );
    }

    // Normalize and validate URL
    const normalizedUrl = LinkValidator.normalizeUrl(url);
    if (!LinkValidator.isValidUrl(normalizedUrl)) {
      return NextResponse.json(
        { success: false, message: 'Invalid URL format' },
        { status: 400 }
      );
    }

    try {
      const metadata = await LinkValidator.fetchMetadata(normalizedUrl);

      return NextResponse.json({
        success: true,
        url: normalizedUrl,
        metadata
      });

    } catch (error) {
      console.error('Metadata fetch error:', error);
      return NextResponse.json(
        {
          success: false,
          message: 'Failed to fetch metadata',
          error: error instanceof Error ? error.message : 'Unknown error',
          url: normalizedUrl
        },
        { status: 422 }
      );
    }

  } catch (error) {
    console.error('Metadata API error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}