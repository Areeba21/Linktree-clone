import { NextRequest, NextResponse } from 'next/server';
import { backupService } from '@/lib/backupService';
import { requirePremium } from '@/lib/premiumMiddleware';
import { rateLimits, corsHandler, setSecurityHeaders } from '@/lib/security';
import { asyncHandler, createError } from '@/lib/errors';
import { z } from 'zod';

const exportSchema = z.object({
  format: z.enum(['json', 'csv']).default('json'),
  include: z.object({
    links: z.boolean().default(true),
    domains: z.boolean().default(true),
    webhooks: z.boolean().default(true),
    analytics: z.boolean().default(true)
  }).optional()
});

// GET - Export user data
export const GET = asyncHandler(async (request: NextRequest) => {
  // Handle CORS
  const corsResponse = corsHandler(request);
  if (corsResponse) return corsResponse;

  // Rate limiting (stricter for exports)
  const rateLimitResponse = rateLimits.auth(request);
  if (rateLimitResponse) return rateLimitResponse;

  // Require premium authentication
  const { user, error } = await requirePremium(request);
  if (error) return error;

  try {
    const url = new URL(request.url);
    const format = url.searchParams.get('format') || 'json';
    const includeLinks = url.searchParams.get('include_links') !== 'false';
    const includeDomains = url.searchParams.get('include_domains') !== 'false';
    const includeWebhooks = url.searchParams.get('include_webhooks') !== 'false';
    const includeAnalytics = url.searchParams.get('include_analytics') !== 'false';

    const validatedParams = exportSchema.parse({
      format,
      include: {
        links: includeLinks,
        domains: includeDomains,
        webhooks: includeWebhooks,
        analytics: includeAnalytics
      }
    });

    if (validatedParams.format === 'json') {
      // Export as JSON
      const exportResult = await backupService.exportAsJSON(user._id.toString());

      if (!exportResult.success) {
        throw createError.internal(exportResult.error || 'Export failed');
      }

      // Filter data based on include parameters
      const filteredData = {
        ...exportResult.data,
        links: validatedParams.include?.links ? exportResult.data!.links : [],
        domains: validatedParams.include?.domains ? exportResult.data!.domains : [],
        webhooks: validatedParams.include?.webhooks ? exportResult.data!.webhooks : [],
        analytics_summary: validatedParams.include?.analytics ? exportResult.data!.analytics_summary : null
      };

      const filename = `linktree_backup_${user.username}_${new Date().toISOString().split('T')[0]}.json`;

      const response = new NextResponse(JSON.stringify(filteredData, null, 2), {
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename="${filename}"`,
          'Cache-Control': 'no-cache, no-store, must-revalidate',
        },
      });

      return setSecurityHeaders(response);

    } else if (validatedParams.format === 'csv') {
      // Export as CSV files (ZIP would be ideal but we'll return JSON with file info)
      const exportResult = await backupService.exportAsCSV(user._id.toString());

      if (!exportResult.success) {
        throw createError.internal(exportResult.error || 'CSV export failed');
      }

      const response = NextResponse.json({
        success: true,
        message: 'CSV export completed',
        files: exportResult.files,
        download_info: {
          format: 'csv',
          exported_at: new Date().toISOString(),
          files_count: exportResult.files?.length || 0
        }
      });

      return setSecurityHeaders(response);
    }

  } catch (error) {
    console.error('Export error:', error);
    if (error instanceof z.ZodError) {
      throw createError.validation('Invalid export parameters', error.errors.map(e => `${e.path.join('.')}: ${e.message}`));
    }
    if (error instanceof Error && error.message.includes('validation')) {
      throw error;
    }
    throw createError.internal('Failed to export data');
  }
});

export const OPTIONS = async (request: NextRequest) => {
  const response = new NextResponse(null, { status: 200 });
  return setSecurityHeaders(response);
};