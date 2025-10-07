import { UAParser } from 'ua-parser-js';
import { NextRequest } from 'next/server';

export interface ProcessedAnalyticsData {
  ip_address: string;
  user_agent: string;
  referrer?: string;
  country?: string;
  country_code?: string;
  region?: string;
  city?: string;
  timezone?: string;
  device_type: string;
  browser_name?: string;
  browser_version?: string;
  os_name?: string;
  os_version?: string;
  is_mobile: boolean;
  is_tablet: boolean;
  is_desktop: boolean;
  is_bot: boolean;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
}

/**
 * Extract geographic information from IP address
 */
// Simple IP-to-location mapping for common cases
const basicGeoMapping: Record<string, any> = {
  '8.8.8.8': { country: 'US', city: 'Mountain View', region: 'CA', timezone: 'America/Los_Angeles' },
  '1.1.1.1': { country: 'US', city: 'San Francisco', region: 'CA', timezone: 'America/Los_Angeles' },
  '208.67.222.222': { country: 'US', city: 'San Francisco', region: 'CA', timezone: 'America/Los_Angeles' },
};

// Cache the geoip module to avoid repeated require calls
let geoipModule: any = null;
let geoipInitialized = false;

export function getGeographicData(ip: string) {
  // Check if it's a private/local IP
  if (ip === '127.0.0.1' || ip === '::1' || ip.startsWith('192.168.') || ip.startsWith('10.') || ip.startsWith('172.')) {
    return {
      country: 'Local',
      country_code: 'LO',
      region: 'Local',
      city: 'Local',
      timezone: undefined,
    };
  }

  // Check basic mapping first
  if (basicGeoMapping[ip]) {
    const mapped = basicGeoMapping[ip];
    return {
      country: mapped.country,
      country_code: mapped.country?.toLowerCase(),
      region: mapped.region,
      city: mapped.city,
      timezone: mapped.timezone,
    };
  }

  try {
    // Try to use geoip-lite if available
    if (!geoipInitialized) {
      try {
        geoipModule = require('geoip-lite');
        console.log('GeoIP module loaded successfully');
        geoipInitialized = true;
      } catch (requireError) {
        console.log('GeoIP module not available, using basic location detection');
        geoipModule = null;
        geoipInitialized = true;
      }
    }

    if (geoipModule) {
      const geo = geoipModule.lookup(ip);
      if (geo) {
        return {
          country: geo.country,
          country_code: geo.country?.toLowerCase(),
          region: geo.region,
          city: geo.city,
          timezone: geo.timezone,
        };
      }
    }

    // Fallback: Basic country detection based on IP ranges
    const firstOctet = parseInt(ip.split('.')[0]);
    if (firstOctet >= 1 && firstOctet <= 126) {
      return {
        country: 'Unknown',
        country_code: 'XX',
        region: 'Unknown',
        city: 'Unknown',
        timezone: undefined,
      };
    }

    return {
      country: 'Unknown',
      country_code: 'XX',
      region: 'Unknown',
      city: 'Unknown',
      timezone: undefined,
    };
  } catch (error) {
    return {
      country: 'Unknown',
      country_code: 'XX',
      region: 'Unknown',
      city: 'Unknown',
      timezone: undefined,
    };
  }
}

/**
 * Parse user agent string to extract device and browser information
 */
export function parseUserAgent(userAgentString: string) {
  try {
    const parser = new UAParser(userAgentString);
    const result = parser.getResult();

    // Determine device type
    let deviceType = 'unknown';
    if (result.device.type) {
      deviceType = result.device.type;
    } else if (result.os.name) {
      // Fallback logic for desktop detection
      const desktopOS = ['Windows', 'Mac OS', 'Linux', 'Ubuntu', 'Debian', 'Fedora'];
      if (desktopOS.some(os => result.os.name?.includes(os))) {
        deviceType = 'desktop';
      }
    }

    // Check if it's a bot
    const isBot = detectBot(userAgentString);

    return {
      device_type: deviceType,
      browser_name: result.browser.name || undefined,
      browser_version: result.browser.version || undefined,
      os_name: result.os.name || undefined,
      os_version: result.os.version || undefined,
      is_mobile: deviceType === 'mobile',
      is_tablet: deviceType === 'tablet',
      is_desktop: deviceType === 'desktop',
      is_bot: isBot,
    };
  } catch (error) {
    console.error('Error parsing user agent:', error);
    return {
      device_type: 'unknown',
      browser_name: undefined,
      browser_version: undefined,
      os_name: undefined,
      os_version: undefined,
      is_mobile: false,
      is_tablet: false,
      is_desktop: false,
      is_bot: false,
    };
  }
}

/**
 * Detect if the user agent is a bot
 */
export function detectBot(userAgent: string): boolean {
  const botPatterns = [
    /bot/i,
    /crawler/i,
    /spider/i,
    /scraper/i,
    /curl/i,
    /wget/i,
    /postman/i,
    /insomnia/i,
    /python-requests/i,
    /node-fetch/i,
    /axios/i,
    /http/i,
    /facebook/i,
    /twitter/i,
    /linkedin/i,
    /whatsapp/i,
    /telegram/i,
    /slack/i,
    /discord/i,
    /googlebot/i,
    /bingbot/i,
    /yahoo/i,
    /duckduckbot/i,
    /baiduspider/i,
    /yandexbot/i,
    /facebookexternalhit/i,
    /twitterbot/i,
    /linkedinbot/i,
    /slackbot/i,
    /telegrambot/i,
    /whatsapp/i,
    /skypeUri/i,
  ];

  return botPatterns.some(pattern => pattern.test(userAgent));
}

/**
 * Extract UTM parameters from referrer URL
 */
export function extractUTMParameters(url: string) {
  try {
    const urlObj = new URL(url);
    const params = urlObj.searchParams;

    return {
      utm_source: params.get('utm_source') || undefined,
      utm_medium: params.get('utm_medium') || undefined,
      utm_campaign: params.get('utm_campaign') || undefined,
      utm_term: params.get('utm_term') || undefined,
      utm_content: params.get('utm_content') || undefined,
    };
  } catch (error) {
    return {
      utm_source: undefined,
      utm_medium: undefined,
      utm_campaign: undefined,
      utm_term: undefined,
      utm_content: undefined,
    };
  }
}

/**
 * Get client IP address from request headers
 */
export function getClientIP(request: NextRequest): string {
  // Try various headers that might contain the real IP
  const xForwardedFor = request.headers.get('x-forwarded-for');
  if (xForwardedFor) {
    return xForwardedFor.split(',')[0].trim();
  }

  const xRealIP = request.headers.get('x-real-ip');
  if (xRealIP) {
    return xRealIP.trim();
  }

  const cfConnectingIP = request.headers.get('cf-connecting-ip');
  if (cfConnectingIP) {
    return cfConnectingIP.trim();
  }

  const xClientIP = request.headers.get('x-client-ip');
  if (xClientIP) {
    return xClientIP.trim();
  }

  // Fallback to connection remote address
  return request.ip || '127.0.0.1';
}

/**
 * Process request to extract all analytics data
 */
export function processRequestForAnalytics(request: NextRequest): ProcessedAnalyticsData {
  const ip = getClientIP(request);
  const userAgent = request.headers.get('user-agent') || '';
  const referrer = request.headers.get('referer') || request.headers.get('referrer');

  // Get geographic data
  const geoData = getGeographicData(ip);

  // Parse user agent
  const uaData = parseUserAgent(userAgent);

  // Extract UTM parameters from referrer
  const utmData = referrer ? extractUTMParameters(referrer) : {
    utm_source: undefined,
    utm_medium: undefined,
    utm_campaign: undefined,
    utm_term: undefined,
    utm_content: undefined,
  };

  return {
    ip_address: ip.substring(0, 45), // Limit to max IP length
    user_agent: userAgent.substring(0, 1000), // Limit user agent length
    referrer: referrer?.substring(0, 500), // Limit referrer length
    ...geoData,
    ...uaData,
    ...utmData,
  };
}

/**
 * Anonymize IP address for privacy compliance
 */
export function anonymizeIP(ip: string): string {
  if (ip.includes(':')) {
    // IPv6 - zero out the last 80 bits (keep first 48 bits)
    const parts = ip.split(':');
    if (parts.length >= 3) {
      return parts.slice(0, 3).join(':') + '::';
    }
  } else {
    // IPv4 - zero out the last octet
    const parts = ip.split('.');
    if (parts.length === 4) {
      return parts.slice(0, 3).join('.') + '.0';
    }
  }
  return ip;
}

/**
 * Validate and sanitize analytics data for simplified schema
 */
export function sanitizeAnalyticsData(data: Partial<ProcessedAnalyticsData>) {
  return {
    ip_address: (data.ip_address || '127.0.0.1').substring(0, 45),
    user_agent: (data.user_agent || '').substring(0, 1000),
    referrer: (data.referrer || '').substring(0, 500),
    country: (data.country || 'Unknown').substring(0, 100),
    city: (data.city || 'Unknown').substring(0, 100),
    device_type: data.device_type || 'unknown',
  };
}

/**
 * Generate analytics summary for a time period
 */
export function generateAnalyticsSummary(clicks: any[]) {
  const summary = {
    total_clicks: clicks.length,
    unique_ips: new Set(clicks.map(c => c.ip_address)).size,
    countries: {} as Record<string, number>,
    devices: {} as Record<string, number>,
    browsers: {} as Record<string, number>,
    operating_systems: {} as Record<string, number>,
    utm_sources: {} as Record<string, number>,
    bot_clicks: clicks.filter(c => c.is_bot).length,
    mobile_clicks: clicks.filter(c => c.is_mobile).length,
    desktop_clicks: clicks.filter(c => c.is_desktop).length,
    tablet_clicks: clicks.filter(c => c.is_tablet).length,
  };

  // Count countries
  clicks.forEach(click => {
    if (click.country) {
      summary.countries[click.country] = (summary.countries[click.country] || 0) + 1;
    }
  });

  // Count devices
  clicks.forEach(click => {
    if (click.device_type) {
      summary.devices[click.device_type] = (summary.devices[click.device_type] || 0) + 1;
    }
  });

  // Count browsers
  clicks.forEach(click => {
    if (click.browser_name) {
      summary.browsers[click.browser_name] = (summary.browsers[click.browser_name] || 0) + 1;
    }
  });

  // Count operating systems
  clicks.forEach(click => {
    if (click.os_name) {
      summary.operating_systems[click.os_name] = (summary.operating_systems[click.os_name] || 0) + 1;
    }
  });

  // Count UTM sources
  clicks.forEach(click => {
    if (click.utm_source) {
      summary.utm_sources[click.utm_source] = (summary.utm_sources[click.utm_source] || 0) + 1;
    }
  });

  return summary;
}