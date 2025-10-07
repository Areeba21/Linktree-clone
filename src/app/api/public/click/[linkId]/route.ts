import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import Link from '@/models/Link';
import ClickAnalytics from '@/models/ClickAnalytics';
import { validateRequest, linkIdSchema } from '@/lib/validation';
import { asyncHandler, createError } from '@/lib/errors';
import { rateLimits, corsHandler, setSecurityHeaders } from '@/lib/security';
import { LinkValidator } from '@/lib/linkValidation';
import { processRequestForAnalytics, sanitizeAnalyticsData } from '@/lib/analyticsUtils';

export const POST = asyncHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ linkId: string }> }
) => {
  // Await params before using
  const resolvedParams = await params;

  // Handle CORS
  const corsResponse = corsHandler(request);
  if (corsResponse) return corsResponse;

  // Rate limiting for click tracking
  const rateLimitResponse = rateLimits.clickTracking(request);
  if (rateLimitResponse) return rateLimitResponse;

  await connectDB();

  // Validate link ID parameter
  const validation = validateRequest(linkIdSchema, { linkId: resolvedParams.linkId });
  if (!validation.success) {
    throw createError.validation('Invalid link ID format', validation.errors);
  }

  const { linkId } = validation.data!;

  const link = await Link.findById(linkId).select('url is_active scheduled_at');

  if (!link) {
    throw createError.notFound('Link');
  }

  // Check if link is currently active
  if (!link.is_active) {
    throw createError.validation('Link is not active');
  }

  // Check if link is scheduled for future
  if (link.scheduled_at && new Date() < link.scheduled_at) {
    throw createError.validation('Link is scheduled to be active later');
  }

  // Process request to extract comprehensive analytics data
  const analyticsData = processRequestForAnalytics(request);
  const sanitizedData = sanitizeAnalyticsData(analyticsData);

  // Create click analytics record with enhanced data
  const clickAnalytics = new ClickAnalytics({
    link_id: linkId,
    clicked_at: new Date(),
    ...sanitizedData
  });

  await clickAnalytics.save();

  // Increment click count for the link
  await Link.findByIdAndUpdate(linkId, { $inc: { clicks_count: 1 } });

  const response = NextResponse.json({
    success: true,
    message: 'Click tracked successfully',
    redirect_url: link.url,
    click_id: clickAnalytics._id,
    timestamp: clickAnalytics.clicked_at
  });

  return setSecurityHeaders(response);
});