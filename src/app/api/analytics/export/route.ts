import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import Link from '@/models/Link';
import ClickAnalytics from '@/models/ClickAnalytics';
import User from '@/models/User';
import { asyncHandler, createError } from '@/lib/errors';
import { rateLimits, corsHandler, setSecurityHeaders } from '@/lib/security';
import mongoose from 'mongoose';
import * as csv from 'csv-writer';
import { Readable } from 'stream';

function getUserIdFromAuth(request: NextRequest): string | null {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.substring(7);
  const match = token.match(/mock-jwt-token-([^-]+)-/);
  return match ? match[1] : null;
}

export const POST = asyncHandler(async (request: NextRequest) => {
  // Handle CORS
  const corsResponse = corsHandler(request);
  if (corsResponse) return corsResponse;

  // Rate limiting for export operations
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

  const body = await request.json();
  const {
    format = 'json', // json, csv
    type = 'raw', // raw, summary, geographic, device, browser
    linkId,
    startDate,
    endDate,
    includeBot = false,
    fields = []
  } = body;

  // Validate format
  if (!['json', 'csv'].includes(format)) {
    throw createError.validation('Invalid export format. Must be json or csv');
  }

  // Validate type
  if (!['raw', 'summary', 'geographic', 'device', 'browser', 'campaign'].includes(type)) {
    throw createError.validation('Invalid export type');
  }

  // Build filter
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

  let data: any[] = [];
  let filename = `analytics_${type}_${new Date().toISOString().split('T')[0]}`;

  try {
    switch (type) {
      case 'raw':
        data = await getRawAnalytics(filter, fields);
        filename = `raw_analytics_${Date.now()}`;
        break;

      case 'summary':
        data = await getSummaryAnalytics(filter);
        filename = `summary_analytics_${Date.now()}`;
        break;

      case 'geographic':
        data = await getGeographicAnalytics(filter);
        filename = `geographic_analytics_${Date.now()}`;
        break;

      case 'device':
        data = await getDeviceAnalytics(filter);
        filename = `device_analytics_${Date.now()}`;
        break;

      case 'browser':
        data = await getBrowserAnalytics(filter);
        filename = `browser_analytics_${Date.now()}`;
        break;

      case 'campaign':
        data = await getCampaignAnalytics(filter);
        filename = `campaign_analytics_${Date.now()}`;
        break;
    }

    if (format === 'csv') {
      return handleCSVExport(data, filename, type);
    } else {
      return handleJSONExport(data, filename, type);
    }

  } catch (error) {
    console.error('Analytics export error:', error);
    throw createError.internal('Failed to export analytics data');
  }
});

async function getRawAnalytics(filter: any, fields: string[]) {
  const defaultFields = [
    'link_id', 'clicked_at', 'ip_address', 'user_agent', 'referrer',
    'country', 'city', 'device_type', 'browser_name', 'os_name',
    'utm_source', 'utm_medium', 'utm_campaign'
  ];

  const selectFields = fields.length > 0 ? fields.join(' ') : defaultFields.join(' ');

  return ClickAnalytics.find(filter)
    .select(selectFields)
    .populate('link_id', 'title url')
    .sort({ clicked_at: -1 })
    .limit(10000) // Limit to prevent memory issues
    .lean();
}

async function getSummaryAnalytics(filter: any) {
  const [totalClicks, uniqueVisitors, topCountries, topDevices] = await Promise.all([
    ClickAnalytics.countDocuments(filter),
    ClickAnalytics.distinct('ip_address', filter).then(ips => ips.length),
    ClickAnalytics.aggregate([
      { $match: filter },
      { $match: { country: { $exists: true, $ne: null } } },
      { $group: { _id: '$country', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]),
    ClickAnalytics.aggregate([
      { $match: filter },
      { $group: { _id: '$device_type', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ])
  ]);

  return [{
    total_clicks: totalClicks,
    unique_visitors: uniqueVisitors,
    top_countries: topCountries,
    device_breakdown: topDevices,
    generated_at: new Date().toISOString()
  }];
}

async function getGeographicAnalytics(filter: any) {
  return ClickAnalytics.aggregate([
    { $match: filter },
    { $match: { country: { $exists: true, $ne: null } } },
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
    { $sort: { clicks: -1 } }
  ]);
}

async function getDeviceAnalytics(filter: any) {
  return ClickAnalytics.aggregate([
    { $match: filter },
    {
      $group: {
        _id: {
          device_type: '$device_type',
          browser_name: '$browser_name',
          os_name: '$os_name'
        },
        clicks: { $sum: 1 },
        unique_visitors: { $addToSet: '$ip_address' }
      }
    },
    {
      $project: {
        device_type: '$_id.device_type',
        browser_name: '$_id.browser_name',
        os_name: '$_id.os_name',
        clicks: 1,
        unique_visitors: { $size: '$unique_visitors' },
        _id: 0
      }
    },
    { $sort: { clicks: -1 } }
  ]);
}

async function getBrowserAnalytics(filter: any) {
  return ClickAnalytics.aggregate([
    { $match: filter },
    { $match: { browser_name: { $exists: true, $ne: null } } },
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
    { $sort: { clicks: -1 } }
  ]);
}

async function getCampaignAnalytics(filter: any) {
  return ClickAnalytics.aggregate([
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
          campaign: '$utm_campaign',
          term: '$utm_term',
          content: '$utm_content'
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
        utm_term: '$_id.term',
        utm_content: '$_id.content',
        clicks: 1,
        unique_visitors: { $size: '$unique_visitors' },
        _id: 0
      }
    },
    { $sort: { clicks: -1 } }
  ]);
}

function handleJSONExport(data: any[], filename: string, type: string) {
  const jsonData = {
    export_info: {
      type,
      format: 'json',
      generated_at: new Date().toISOString(),
      record_count: data.length
    },
    data
  };

  const response = new NextResponse(JSON.stringify(jsonData, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="${filename}.json"`,
      'Cache-Control': 'no-cache'
    }
  });

  return setSecurityHeaders(response);
}

async function handleCSVExport(data: any[], filename: string, type: string) {
  if (data.length === 0) {
    throw createError.validation('No data available for export');
  }

  // Generate CSV headers from first record
  const headers = Object.keys(data[0]).map(key => ({ id: key, title: key }));

  // Create CSV content
  let csvContent = '';

  // Add headers
  csvContent += headers.map(h => h.title).join(',') + '\n';

  // Add data rows
  for (const row of data) {
    const values = headers.map(header => {
      let value = row[header.id];

      // Handle different data types
      if (value === null || value === undefined) {
        value = '';
      } else if (typeof value === 'object') {
        value = JSON.stringify(value);
      } else if (typeof value === 'string' && value.includes(',')) {
        value = `"${value.replace(/"/g, '""')}"`;
      }

      return value;
    });

    csvContent += values.join(',') + '\n';
  }

  const response = new NextResponse(csvContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="${filename}.csv"`,
      'Cache-Control': 'no-cache'
    }
  });

  return setSecurityHeaders(response);
}

// GET endpoint for export templates/info
export const GET = asyncHandler(async (request: NextRequest) => {
  const corsResponse = corsHandler(request);
  if (corsResponse) return corsResponse;

  const userId = getUserIdFromAuth(request);
  if (!userId) {
    throw createError.authentication();
  }

  const availableFields = [
    'link_id', 'clicked_at', 'ip_address', 'user_agent', 'referrer',
    'country', 'country_code', 'region', 'city', 'timezone',
    'device_type', 'browser_name', 'browser_version', 'os_name', 'os_version',
    'is_mobile', 'is_tablet', 'is_desktop', 'is_bot',
    'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'
  ];

  const exportTypes = [
    {
      type: 'raw',
      description: 'Raw click data with all available fields',
      formats: ['json', 'csv'],
      fields: availableFields
    },
    {
      type: 'summary',
      description: 'Aggregated summary statistics',
      formats: ['json', 'csv'],
      fields: ['total_clicks', 'unique_visitors', 'top_countries', 'device_breakdown']
    },
    {
      type: 'geographic',
      description: 'Geographic analytics by country and city',
      formats: ['json', 'csv'],
      fields: ['country', 'country_code', 'city', 'clicks', 'unique_visitors']
    },
    {
      type: 'device',
      description: 'Device, browser, and OS analytics',
      formats: ['json', 'csv'],
      fields: ['device_type', 'browser_name', 'os_name', 'clicks', 'unique_visitors']
    },
    {
      type: 'browser',
      description: 'Browser-specific analytics',
      formats: ['json', 'csv'],
      fields: ['browser', 'version', 'clicks', 'unique_visitors']
    },
    {
      type: 'campaign',
      description: 'UTM campaign tracking analytics',
      formats: ['json', 'csv'],
      fields: ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'clicks', 'unique_visitors']
    }
  ];

  const response = NextResponse.json({
    success: true,
    export_options: {
      available_types: exportTypes,
      available_formats: ['json', 'csv'],
      available_fields: availableFields,
      max_records: 10000,
      note: 'Raw exports are limited to 10,000 records. Use date filters for larger datasets.'
    }
  });

  return setSecurityHeaders(response);
});