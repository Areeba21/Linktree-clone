import { NextRequest, NextResponse } from 'next/server';
import { backupService } from '@/lib/backupService';
import { requirePremium } from '@/lib/premiumMiddleware';
import { rateLimits, corsHandler, setSecurityHeaders } from '@/lib/security';
import { asyncHandler, createError } from '@/lib/errors';
import { z } from 'zod';

const importSchema = z.object({
  backup_data: z.object({
    export_info: z.object({
      version: z.string(),
      exported_at: z.string(),
      format: z.string()
    }),
    user: z.object({}).optional(),
    links: z.array(z.object({})).optional(),
    domains: z.array(z.object({})).optional(),
    webhooks: z.array(z.object({})).optional(),
    analytics_summary: z.object({}).optional()
  }),
  options: z.object({
    overwrite: z.boolean().default(false),
    skip_duplicates: z.boolean().default(true),
    import_links: z.boolean().default(true),
    import_domains: z.boolean().default(true),
    import_webhooks: z.boolean().default(true)
  }).default({})
});

// POST - Import user data
export const POST = asyncHandler(async (request: NextRequest) => {
  // Handle CORS
  const corsResponse = corsHandler(request);
  if (corsResponse) return corsResponse;

  // Rate limiting (stricter for imports)
  const rateLimitResponse = rateLimits.auth(request);
  if (rateLimitResponse) return rateLimitResponse;

  // Require premium authentication
  const { user, error } = await requirePremium(request);
  if (error) return error;

  try {
    const body = await request.json();
    const validatedData = importSchema.parse(body);

    const { backup_data, options } = validatedData;

    // Validate backup version compatibility
    const supportedVersions = ['1.0'];
    if (!supportedVersions.includes(backup_data.export_info.version)) {
      throw createError.validation(`Unsupported backup version: ${backup_data.export_info.version}. Supported versions: ${supportedVersions.join(', ')}`);
    }

    // Filter backup data based on import options
    const filteredBackupData = {
      ...backup_data,
      links: options.import_links ? backup_data.links : undefined,
      domains: options.import_domains ? backup_data.domains : undefined,
      webhooks: options.import_webhooks ? backup_data.webhooks : undefined
    };

    // Perform import
    const importResult = await backupService.importBackup(
      user._id.toString(),
      filteredBackupData,
      {
        overwrite: options.overwrite,
        skipDuplicates: options.skip_duplicates
      }
    );

    if (!importResult.success && importResult.errors.length > 0) {
      throw createError.internal(`Import failed: ${importResult.errors.join(', ')}`);
    }

    const response = NextResponse.json({
      success: true,
      message: 'Data import completed',
      import_summary: {
        imported: importResult.imported,
        skipped: importResult.skipped,
        total_imported: Object.values(importResult.imported).reduce((sum, count) => sum + count, 0),
        total_skipped: Object.values(importResult.skipped).reduce((sum, count) => sum + count, 0),
        errors: importResult.errors
      },
      warnings: importResult.errors.length > 0 ? [
        'Some items could not be imported. Check the errors for details.'
      ] : [],
      next_steps: [
        ...(importResult.imported.webhooks > 0 ? ['Review and activate imported webhooks in the integrations section'] : []),
        ...(importResult.imported.domains > 0 ? ['Verify imported custom domains in the domains section'] : []),
        'Review imported links and update order if needed'
      ]
    });

    return setSecurityHeaders(response);

  } catch (error) {
    console.error('Import error:', error);
    if (error instanceof z.ZodError) {
      throw createError.validation('Invalid import data', error.errors.map(e => `${e.path.join('.')}: ${e.message}`));
    }
    if (error instanceof Error && error.message.includes('validation')) {
      throw error;
    }
    throw createError.internal('Failed to import data');
  }
});

export const OPTIONS = async (request: NextRequest) => {
  const response = new NextResponse(null, { status: 200 });
  return setSecurityHeaders(response);
};