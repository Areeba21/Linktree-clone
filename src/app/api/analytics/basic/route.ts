import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import Link from '@/models/Link';
import ClickAnalytics from '@/models/ClickAnalytics';
import User from '@/models/User';
import { asyncHandler, createError } from '@/lib/errors';
import { rateLimits, corsHandler, setSecurityHeaders } from '@/lib/security';

function getUserIdFromAuth(request: NextRequest): string | null {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  
  const token = authHeader.substring(7);
  const match = token.match(/mock-jwt-token-([^-]+)-/);
  return match ? match[1] : null;
}

export const GET = asyncHandler(async (request: NextRequest) => {
  // Handle CORS
  const corsResponse = corsHandler(request);
  if (corsResponse) return corsResponse;

  // Rate limiting
  const rateLimitResponse = rateLimits.general(request);
  if (rateLimitResponse) return rateLimitResponse;

  await connectDB();
  
  const userId = getUserIdFromAuth(request);
  if (!userId) {
    throw createError.authentication();
  }

  const user = await User.findById(userId).select('_id');
  if (!user) {
    throw createError.notFound('User');
  }

  const userLinks = await Link.find({ user_id: userId, is_active: true })
    .select('_id title')
    .limit(100); // Prevent excessive queries
    
  const linkIds = userLinks.map(link => link._id);

  if (linkIds.length === 0) {
    const response = NextResponse.json({
      success: true,
      analytics: {
        total_clicks: 0,
        clicks_last_30_days: 0,
        clicks_last_7_days: 0,
        clicks_last_24_hours: 0,
        total_links: 0,
        active_links: 0,
        top_performing_links: [],
        link_performance: []
      }
    });
    return setSecurityHeaders(response);
  }

  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const [
    totalClicks,
    clicksLast30Days,
    clicksLast7Days,
    clicksLast24Hours,
    clicksByLink
  ] = await Promise.all([
    ClickAnalytics.countDocuments({ link_id: { $in: linkIds } }),
    
    ClickAnalytics.countDocuments({
      link_id: { $in: linkIds },
      clicked_at: { $gte: thirtyDaysAgo }
    }),
    
    ClickAnalytics.countDocuments({
      link_id: { $in: linkIds },
      clicked_at: { $gte: sevenDaysAgo }
    }),
    
    ClickAnalytics.countDocuments({
      link_id: { $in: linkIds },
      clicked_at: { $gte: oneDayAgo }
    }),

    ClickAnalytics.aggregate([
      { $match: { link_id: { $in: linkIds } } },
      { $group: { _id: '$link_id', clickCount: { $sum: 1 } } },
      { $sort: { clickCount: -1 } },
      { $limit: 100 } // Limit aggregation results
    ])
  ]);

  const linkClicksMap = new Map<string, number>();
  clicksByLink.forEach((item: { _id: string; clickCount: number }) => {
    linkClicksMap.set(item._id.toString(), item.clickCount);
  });

  const linkAnalytics = userLinks.map(link => ({
    link_id: link._id,
    title: link.title,
    total_clicks: linkClicksMap.get(link._id.toString()) || 0
  }));

  const topLinks = linkAnalytics
    .filter(link => link.total_clicks > 0)
    .sort((a, b) => b.total_clicks - a.total_clicks)
    .slice(0, 10);

  const response = NextResponse.json({
    success: true,
    analytics: {
      total_clicks: totalClicks,
      clicks_last_30_days: clicksLast30Days,
      clicks_last_7_days: clicksLast7Days,
      clicks_last_24_hours: clicksLast24Hours,
      total_links: userLinks.length,
      active_links: userLinks.length,
      top_performing_links: topLinks,
      link_performance: linkAnalytics,
      generated_at: new Date().toISOString()
    }
  });

  return setSecurityHeaders(response);
});