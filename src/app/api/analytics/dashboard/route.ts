import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import Link from '@/models/Link';
import ClickAnalytics from '@/models/ClickAnalytics';
import User from '@/models/User';
import { asyncHandler, createError } from '@/lib/errors';
import { rateLimits, corsHandler, setSecurityHeaders } from '@/lib/security';
import mongoose from 'mongoose';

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

  // Get user's links for filtering
  const userLinks = await Link.find({ user_id: userId }).select('_id title url');
  const linkIds = userLinks.map(link => link._id);

  if (linkIds.length === 0) {
    return setSecurityHeaders(NextResponse.json({
      success: true,
      dashboard: {
        overview: {
          total_clicks: 0,
          unique_visitors: 0,
          total_links: 0,
          active_links: 0
        },
        recent_activity: [],
        real_time: {
          last_hour: 0,
          last_24_hours: 0,
          live_visitors: 0
        },
        top_performing: {
          links: [],
          countries: [],
          devices: []
        },
        trends: {
          daily_clicks: [],
          weekly_comparison: {
            this_week: 0,
            last_week: 0,
            change_percent: 0
          }
        }
      }
    }));
  }

  const now = new Date();
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
  const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);

  // Run all analytics queries in parallel for better performance
  const [
    totalClicks,
    uniqueVisitors,
    activeLinks,
    recentActivity,
    lastHourClicks,
    last24HourClicks,
    liveVisitors,
    topLinks,
    topCountries,
    topDevices,
    dailyTrends,
    thisWeekClicks,
    lastWeekClicks,
    realTimeStats
  ] = await Promise.all([
    // Total clicks (all time)
    ClickAnalytics.countDocuments({ link_id: { $in: linkIds } }),

    // Unique visitors (all time)
    ClickAnalytics.distinct('ip_address', { link_id: { $in: linkIds } }).then(ips => ips.length),

    // Active links count
    Link.countDocuments({ user_id: userId, is_active: true }),

    // Recent activity (last 50 clicks)
    ClickAnalytics.find({ link_id: { $in: linkIds } })
      .populate('link_id', 'title')
      .sort({ clicked_at: -1 })
      .limit(50)
      .select('clicked_at country city device_type browser_name link_id')
      .lean(),

    // Last hour clicks
    ClickAnalytics.countDocuments({
      link_id: { $in: linkIds },
      clicked_at: { $gte: oneHourAgo }
    }),

    // Last 24 hours clicks
    ClickAnalytics.countDocuments({
      link_id: { $in: linkIds },
      clicked_at: { $gte: oneDayAgo }
    }),

    // Live visitors (active in last 5 minutes)
    ClickAnalytics.distinct('ip_address', {
      link_id: { $in: linkIds },
      clicked_at: { $gte: fiveMinutesAgo }
    }).then(ips => ips.length),

    // Top performing links (last 30 days)
    ClickAnalytics.aggregate([
      {
        $match: {
          link_id: { $in: linkIds },
          clicked_at: { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) }
        }
      },
      { $group: { _id: '$link_id', clicks: { $sum: 1 } } },
      { $sort: { clicks: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'links',
          localField: '_id',
          foreignField: '_id',
          as: 'link_info'
        }
      },
      { $unwind: '$link_info' },
      {
        $project: {
          link_id: '$_id',
          title: '$link_info.title',
          url: '$link_info.url',
          clicks: 1,
          _id: 0
        }
      }
    ]),

    // Top countries (last 30 days)
    ClickAnalytics.aggregate([
      {
        $match: {
          link_id: { $in: linkIds },
          clicked_at: { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) },
          country: { $exists: true, $ne: null, $ne: '' }
        }
      },
      {
        $group: {
          _id: '$country',
          clicks: { $sum: 1 },
          country_code: { $first: '$country_code' }
        }
      },
      { $sort: { clicks: -1 } },
      { $limit: 10 },
      {
        $project: {
          country: '$_id',
          country_code: 1,
          clicks: 1,
          _id: 0
        }
      }
    ]),

    // Top devices (last 30 days)
    ClickAnalytics.aggregate([
      {
        $match: {
          link_id: { $in: linkIds },
          clicked_at: { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) }
        }
      },
      { $group: { _id: '$device_type', clicks: { $sum: 1 } } },
      { $sort: { clicks: -1 } },
      {
        $project: {
          device_type: '$_id',
          clicks: 1,
          _id: 0
        }
      }
    ]),

    // Daily trends (last 30 days)
    ClickAnalytics.aggregate([
      {
        $match: {
          link_id: { $in: linkIds },
          clicked_at: { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$clicked_at' },
            month: { $month: '$clicked_at' },
            day: { $dayOfMonth: '$clicked_at' }
          },
          clicks: { $sum: 1 },
          unique_visitors: { $addToSet: '$ip_address' }
        }
      },
      {
        $project: {
          date: {
            $dateFromParts: {
              year: '$_id.year',
              month: '$_id.month',
              day: '$_id.day'
            }
          },
          clicks: 1,
          unique_visitors: { $size: '$unique_visitors' },
          _id: 0
        }
      },
      { $sort: { date: 1 } }
    ]),

    // This week clicks
    ClickAnalytics.countDocuments({
      link_id: { $in: linkIds },
      clicked_at: { $gte: oneWeekAgo }
    }),

    // Last week clicks
    ClickAnalytics.countDocuments({
      link_id: { $in: linkIds },
      clicked_at: { $gte: twoWeeksAgo, $lt: oneWeekAgo }
    }),

    // Real-time stats (last 30 minutes by 5-minute intervals)
    ClickAnalytics.aggregate([
      {
        $match: {
          link_id: { $in: linkIds },
          clicked_at: { $gte: new Date(now.getTime() - 30 * 60 * 1000) }
        }
      },
      {
        $group: {
          _id: {
            interval: {
              $subtract: [
                { $subtract: ['$clicked_at', new Date('1970-01-01')] },
                { $mod: [{ $subtract: ['$clicked_at', new Date('1970-01-01')] }, 5 * 60 * 1000] }
              ]
            }
          },
          clicks: { $sum: 1 }
        }
      },
      {
        $project: {
          timestamp: { $add: [new Date('1970-01-01'), '$_id.interval'] },
          clicks: 1,
          _id: 0
        }
      },
      { $sort: { timestamp: 1 } }
    ])
  ]);

  // Calculate weekly change percentage
  const weeklyChangePercent = lastWeekClicks > 0
    ? Math.round(((thisWeekClicks - lastWeekClicks) / lastWeekClicks) * 100)
    : thisWeekClicks > 0 ? 100 : 0;

  // Format recent activity
  const formattedRecentActivity = recentActivity.map((click: any) => ({
    timestamp: click.clicked_at,
    link_title: click.link_id?.title || 'Unknown Link',
    location: [click.city, click.country].filter(Boolean).join(', ') || 'Unknown',
    device: click.device_type || 'unknown',
    browser: click.browser_name || 'unknown'
  }));

  const dashboard = {
    overview: {
      total_clicks: totalClicks,
      unique_visitors: uniqueVisitors,
      total_links: userLinks.length,
      active_links: activeLinks
    },
    recent_activity: formattedRecentActivity,
    real_time: {
      last_hour: lastHourClicks,
      last_24_hours: last24HourClicks,
      live_visitors: liveVisitors,
      intervals: realTimeStats
    },
    top_performing: {
      links: topLinks,
      countries: topCountries,
      devices: topDevices
    },
    trends: {
      daily_clicks: dailyTrends,
      weekly_comparison: {
        this_week: thisWeekClicks,
        last_week: lastWeekClicks,
        change_percent: weeklyChangePercent
      }
    },
    generated_at: new Date().toISOString()
  };

  const response = NextResponse.json({
    success: true,
    dashboard
  });

  return setSecurityHeaders(response);
});