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

  const { searchParams } = new URL(request.url);
  const linkId = searchParams.get('linkId');
  const startDate = searchParams.get('startDate');
  const endDate = searchParams.get('endDate');
  const groupBy = searchParams.get('groupBy') || 'day'; // day, week, month
  const includeBot = searchParams.get('includeBot') === 'true';

  // Build base filter
  const filter: any = {};

  if (linkId) {
    // Validate link belongs to user
    const link = await Link.findOne({ _id: linkId, user_id: userId });
    if (!link) {
      throw createError.notFound('Link');
    }
    filter.link_id = new mongoose.Types.ObjectId(linkId);
  } else {
    // Get all user's links
    const userLinks = await Link.find({ user_id: userId }).select('_id');
    filter.link_id = { $in: userLinks.map(link => link._id) };
  }

  // Add date filter
  if (startDate || endDate) {
    filter.clicked_at = {};
    if (startDate) filter.clicked_at.$gte = new Date(startDate);
    if (endDate) filter.clicked_at.$lte = new Date(endDate);
  }

  // Filter bots if requested
  if (!includeBot) {
    filter.is_bot = { $ne: true };
  }

  // Run analytics queries in parallel
  const [
    totalClicks,
    uniqueVisitors,
    geographicData,
    deviceData,
    browserData,
    osData,
    timeSeriesData,
    topReferrers,
    campaignData,
    hourlyDistribution
  ] = await Promise.all([
    // Total clicks
    ClickAnalytics.countDocuments(filter),

    // Unique visitors (by IP)
    ClickAnalytics.distinct('ip_address', filter).then(ips => ips.length),

    // Geographic analytics
    ClickAnalytics.aggregate([
      { $match: filter },
      { $match: { country: { $exists: true, $ne: null, $ne: '' } } },
      {
        $group: {
          _id: {
            country: '$country',
            country_code: '$country_code',
            city: '$city'
          },
          clicks: { $sum: 1 },
          unique_visitors: { $addToSet: '$ip_address' }
        }
      },
      {
        $project: {
          country: '$_id.country',
          country_code: '$_id.country_code',
          city: '$_id.city',
          clicks: 1,
          unique_visitors: { $size: '$unique_visitors' },
          _id: 0
        }
      },
      { $sort: { clicks: -1 } },
      { $limit: 50 }
    ]),

    // Device analytics
    ClickAnalytics.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$device_type',
          clicks: { $sum: 1 },
          unique_visitors: { $addToSet: '$ip_address' }
        }
      },
      {
        $project: {
          device_type: '$_id',
          clicks: 1,
          unique_visitors: { $size: '$unique_visitors' },
          _id: 0
        }
      },
      { $sort: { clicks: -1 } }
    ]),

    // Browser analytics
    ClickAnalytics.aggregate([
      { $match: filter },
      { $match: { browser_name: { $exists: true, $ne: null, $ne: '' } } },
      {
        $group: {
          _id: {
            browser: '$browser_name',
            version: '$browser_version'
          },
          clicks: { $sum: 1 },
          unique_visitors: { $addToSet: '$ip_address' }
        }
      },
      {
        $project: {
          browser: '$_id.browser',
          version: '$_id.version',
          clicks: 1,
          unique_visitors: { $size: '$unique_visitors' },
          _id: 0
        }
      },
      { $sort: { clicks: -1 } },
      { $limit: 20 }
    ]),

    // Operating system analytics
    ClickAnalytics.aggregate([
      { $match: filter },
      { $match: { os_name: { $exists: true, $ne: null, $ne: '' } } },
      {
        $group: {
          _id: {
            os: '$os_name',
            version: '$os_version'
          },
          clicks: { $sum: 1 },
          unique_visitors: { $addToSet: '$ip_address' }
        }
      },
      {
        $project: {
          os: '$_id.os',
          version: '$_id.version',
          clicks: 1,
          unique_visitors: { $size: '$unique_visitors' },
          _id: 0
        }
      },
      { $sort: { clicks: -1 } },
      { $limit: 20 }
    ]),

    // Time series data
    getTimeSeriesData(filter, groupBy),

    // Top referrers
    ClickAnalytics.aggregate([
      { $match: filter },
      { $match: { referrer: { $exists: true, $ne: null, $ne: '' } } },
      {
        $group: {
          _id: '$referrer',
          clicks: { $sum: 1 },
          unique_visitors: { $addToSet: '$ip_address' }
        }
      },
      {
        $project: {
          referrer: '$_id',
          clicks: 1,
          unique_visitors: { $size: '$unique_visitors' },
          _id: 0
        }
      },
      { $sort: { clicks: -1 } },
      { $limit: 20 }
    ]),

    // Campaign analytics (UTM parameters)
    ClickAnalytics.aggregate([
      { $match: filter },
      {
        $match: {
          $or: [
            { utm_source: { $exists: true, $ne: null, $ne: '' } },
            { utm_medium: { $exists: true, $ne: null, $ne: '' } },
            { utm_campaign: { $exists: true, $ne: null, $ne: '' } }
          ]
        }
      },
      {
        $group: {
          _id: {
            source: '$utm_source',
            medium: '$utm_medium',
            campaign: '$utm_campaign'
          },
          clicks: { $sum: 1 },
          unique_visitors: { $addToSet: '$ip_address' }
        }
      },
      {
        $project: {
          utm_source: '$_id.source',
          utm_medium: '$_id.medium',
          utm_campaign: '$_id.campaign',
          clicks: 1,
          unique_visitors: { $size: '$unique_visitors' },
          _id: 0
        }
      },
      { $sort: { clicks: -1 } },
      { $limit: 20 }
    ]),

    // Hourly distribution
    ClickAnalytics.aggregate([
      { $match: filter },
      {
        $group: {
          _id: { $hour: '$clicked_at' },
          clicks: { $sum: 1 }
        }
      },
      {
        $project: {
          hour: '$_id',
          clicks: 1,
          _id: 0
        }
      },
      { $sort: { hour: 1 } }
    ])
  ]);

  const response = NextResponse.json({
    success: true,
    analytics: {
      summary: {
        total_clicks: totalClicks,
        unique_visitors: uniqueVisitors,
        filters_applied: {
          link_id: linkId,
          start_date: startDate,
          end_date: endDate,
          include_bot: includeBot,
          group_by: groupBy
        }
      },
      geographic: {
        countries: geographicData.reduce((acc: any, item: any) => {
          const country = item.country;
          if (!acc[country]) {
            acc[country] = {
              country_code: item.country_code,
              total_clicks: 0,
              unique_visitors: 0,
              cities: []
            };
          }
          acc[country].total_clicks += item.clicks;
          acc[country].unique_visitors += item.unique_visitors;
          if (item.city) {
            acc[country].cities.push({
              city: item.city,
              clicks: item.clicks,
              unique_visitors: item.unique_visitors
            });
          }
          return acc;
        }, {}),
        top_countries: geographicData.slice(0, 10)
      },
      technology: {
        devices: deviceData,
        browsers: browserData,
        operating_systems: osData
      },
      time_series: timeSeriesData,
      traffic_sources: {
        referrers: topReferrers,
        campaigns: campaignData
      },
      engagement: {
        hourly_distribution: hourlyDistribution
      },
      generated_at: new Date().toISOString()
    }
  });

  return setSecurityHeaders(response);
});

async function getTimeSeriesData(filter: any, groupBy: string) {
  let dateFormat: any;

  switch (groupBy) {
    case 'hour':
      dateFormat = {
        year: { $year: '$clicked_at' },
        month: { $month: '$clicked_at' },
        day: { $dayOfMonth: '$clicked_at' },
        hour: { $hour: '$clicked_at' }
      };
      break;
    case 'week':
      dateFormat = {
        year: { $year: '$clicked_at' },
        week: { $week: '$clicked_at' }
      };
      break;
    case 'month':
      dateFormat = {
        year: { $year: '$clicked_at' },
        month: { $month: '$clicked_at' }
      };
      break;
    default: // day
      dateFormat = {
        year: { $year: '$clicked_at' },
        month: { $month: '$clicked_at' },
        day: { $dayOfMonth: '$clicked_at' }
      };
  }

  return ClickAnalytics.aggregate([
    { $match: filter },
    {
      $group: {
        _id: dateFormat,
        clicks: { $sum: 1 },
        unique_visitors: { $addToSet: '$ip_address' }
      }
    },
    {
      $project: {
        date: '$_id',
        clicks: 1,
        unique_visitors: { $size: '$unique_visitors' },
        _id: 0
      }
    },
    { $sort: { date: 1 } }
  ]);
}