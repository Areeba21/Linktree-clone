import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import User from '@/models/User';
import CustomDomain from '@/models/CustomDomain';
import { domainService } from '@/lib/domainUtils';
import { requirePremium } from '@/lib/premiumMiddleware';
import { rateLimits, corsHandler, setSecurityHeaders } from '@/lib/security';
import { asyncHandler, createError } from '@/lib/errors';
import { z } from 'zod';

const addCustomDomainSchema = z.object({
  domain: z.string()
    .min(4, 'Domain must be at least 4 characters')
    .max(253, 'Domain must be less than 253 characters')
    .regex(/^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/, 'Invalid domain format')
    .transform(val => val.toLowerCase().trim()),
  verification_method: z.enum(['cname', 'txt']).default('cname')
});

// GET - List user's custom domains
export const GET = asyncHandler(async (request: NextRequest) => {
  // Handle CORS
  const corsResponse = corsHandler(request);
  if (corsResponse) return corsResponse;

  // Rate limiting
  const rateLimitResponse = rateLimits.general(request);
  if (rateLimitResponse) return rateLimitResponse;

  // Require premium authentication
  const { user, error } = await requirePremium(request);
  if (error) return error;

  await connectDB();

  try {
    const domains = await CustomDomain.find({
      user_id: user._id,
      domain_type: 'custom'
    }).sort({ created_at: -1 });

    const response = NextResponse.json({
      success: true,
      domains: domains.map(domain => ({
        id: domain._id,
        domain: domain.domain,
        status: domain.status,
        is_verified: domain.is_verified,
        ssl_status: domain.ssl_status,
        verification_method: domain.verification_method,
        dns_records: domain.dns_records,
        created_at: domain.created_at,
        verified_at: domain.verified_at,
        last_checked_at: domain.last_checked_at
      }))
    });

    return setSecurityHeaders(response);

  } catch (error) {
    console.error('Get custom domains error:', error);
    throw createError.internal('Failed to retrieve custom domains');
  }
});

// POST - Add new custom domain
export const POST = asyncHandler(async (request: NextRequest) => {
  // Handle CORS
  const corsResponse = corsHandler(request);
  if (corsResponse) return corsResponse;

  // Rate limiting
  const rateLimitResponse = rateLimits.general(request);
  if (rateLimitResponse) return rateLimitResponse;

  // Require premium authentication
  const { user, error } = await requirePremium(request);
  if (error) return error;

  await connectDB();

  try {
    const body = await request.json();
    const validatedData = addCustomDomainSchema.parse(body);

    // Validate domain format
    const domainValidation = domainService.validateDomain(validatedData.domain);
    if (!domainValidation.valid) {
      throw createError.validation(domainValidation.error!);
    }

    // Extract clean domain
    const cleanDomain = domainService.extractDomain(validatedData.domain);

    // Check if domain already exists
    const existingDomain = await CustomDomain.findOne({ domain: cleanDomain });
    if (existingDomain) {
      throw createError.validation('This domain is already registered');
    }

    // Check if user already has an active custom domain
    const userActiveDomain = await CustomDomain.findOne({
      user_id: user._id,
      domain_type: 'custom',
      status: 'active'
    });

    if (userActiveDomain) {
      throw createError.validation('You can only have one active custom domain. Please remove the existing domain first.');
    }

    // Generate verification token and DNS records
    const verificationToken = domainService.generateVerificationToken();
    const dnsRecords = domainService.generateCustomDomainRecords(cleanDomain, verificationToken);

    // Create custom domain record
    const customDomain = new CustomDomain({
      user_id: user._id,
      domain: cleanDomain,
      domain_type: 'custom',
      verification_method: validatedData.verification_method,
      verification_token: verificationToken,
      dns_records: dnsRecords,
      status: 'pending',
      is_verified: false,
      ssl_status: 'pending'
    });

    await customDomain.save();

    const response = NextResponse.json({
      success: true,
      message: 'Custom domain added successfully',
      domain: {
        id: customDomain._id,
        domain: customDomain.domain,
        verification_method: customDomain.verification_method,
        verification_token: customDomain.verification_token,
        dns_records: customDomain.dns_records,
        status: customDomain.status,
        instructions: {
          message: `To verify ownership of ${cleanDomain}, please add the following DNS records:`,
          steps: validatedData.verification_method === 'cname' ? [
            `Add a CNAME record pointing ${cleanDomain} to ${dnsRecords[0].value}`,
            `Add a TXT record for ${dnsRecords[1].name} with value: ${verificationToken}`
          ] : [
            `Add a TXT record for ${dnsRecords[1].name} with value: ${verificationToken}`
          ]
        }
      }
    });

    return setSecurityHeaders(response);

  } catch (error) {
    console.error('Add custom domain error:', error);
    if (error instanceof z.ZodError) {
      throw createError.validation('Invalid domain data', error.errors.map(e => `${e.path.join('.')}: ${e.message}`));
    }
    if (error instanceof Error && error.message.includes('validation')) {
      throw error;
    }
    throw createError.internal('Failed to add custom domain');
  }
});

export const OPTIONS = async (request: NextRequest) => {
  const response = new NextResponse(null, { status: 200 });
  return setSecurityHeaders(response);
};