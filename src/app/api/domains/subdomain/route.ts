import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import User from '@/models/User';
import CustomDomain from '@/models/CustomDomain';
import { domainService } from '@/lib/domainUtils';
import { requirePremium } from '@/lib/premiumMiddleware';
import { rateLimits, corsHandler, setSecurityHeaders } from '@/lib/security';
import { asyncHandler, createError } from '@/lib/errors';
import { z } from 'zod';

const addSubdomainSchema = z.object({
  subdomain: z.string()
    .min(3, 'Subdomain must be at least 3 characters')
    .max(63, 'Subdomain must be less than 63 characters')
    .regex(/^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/, 'Invalid subdomain format')
    .transform(val => val.toLowerCase().trim())
});

const checkAvailabilitySchema = z.object({
  subdomain: z.string()
    .min(3, 'Subdomain must be at least 3 characters')
    .max(63, 'Subdomain must be less than 63 characters')
    .regex(/^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/, 'Invalid subdomain format')
    .transform(val => val.toLowerCase().trim())
});

// GET - List user's subdomains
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
    const url = new URL(request.url);
    const checkAvailability = url.searchParams.get('check');

    // Check subdomain availability
    if (checkAvailability) {
      const validation = checkAvailabilitySchema.safeParse({ subdomain: checkAvailability });
      if (!validation.success) {
        throw createError.validation('Invalid subdomain format');
      }

      const subdomain = validation.data.subdomain;

      // Validate subdomain
      const subdomainValidation = domainService.validateSubdomain(subdomain);
      if (!subdomainValidation.valid) {
        throw createError.validation(subdomainValidation.error!);
      }

      const isAvailable = await CustomDomain.isSubdomainAvailable(subdomain);

      const response = NextResponse.json({
        success: true,
        subdomain: subdomain,
        available: isAvailable,
        full_domain: `${subdomain}.${process.env.APP_DOMAIN || 'yourapp.com'}`
      });

      return setSecurityHeaders(response);
    }

    // List user's subdomains
    const subdomains = await CustomDomain.find({
      user_id: user._id,
      domain_type: 'subdomain'
    }).sort({ created_at: -1 });

    const response = NextResponse.json({
      success: true,
      subdomains: subdomains.map(domain => ({
        id: domain._id,
        subdomain: domain.subdomain,
        domain: domain.domain,
        status: domain.status,
        is_verified: domain.is_verified,
        ssl_status: domain.ssl_status,
        created_at: domain.created_at,
        verified_at: domain.verified_at
      }))
    });

    return setSecurityHeaders(response);

  } catch (error) {
    console.error('Get subdomains error:', error);
    if (error instanceof z.ZodError) {
      throw createError.validation('Invalid subdomain format');
    }
    if (error instanceof Error && error.message.includes('validation')) {
      throw error;
    }
    throw createError.internal('Failed to retrieve subdomains');
  }
});

// POST - Add new subdomain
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
    const validatedData = addSubdomainSchema.parse(body);

    // Validate subdomain format
    const subdomainValidation = domainService.validateSubdomain(validatedData.subdomain);
    if (!subdomainValidation.valid) {
      throw createError.validation(subdomainValidation.error!);
    }

    // Check if subdomain is available
    const isAvailable = await CustomDomain.isSubdomainAvailable(validatedData.subdomain);
    if (!isAvailable) {
      throw createError.validation('This subdomain is already taken');
    }

    // Check if user already has an active subdomain
    const userActiveSubdomain = await CustomDomain.findOne({
      user_id: user._id,
      domain_type: 'subdomain',
      status: 'active'
    });

    if (userActiveSubdomain) {
      throw createError.validation('You can only have one active subdomain. Please remove the existing subdomain first.');
    }

    const appDomain = process.env.APP_DOMAIN || 'yourapp.com';
    const fullDomain = `${validatedData.subdomain}.${appDomain}`;

    // Generate verification token (for subdomain, we auto-verify since we control the domain)
    const verificationToken = domainService.generateVerificationToken();
    const dnsRecords = domainService.generateSubdomainRecords(validatedData.subdomain, verificationToken);

    // Create subdomain record
    const customDomain = new CustomDomain({
      user_id: user._id,
      domain: fullDomain,
      subdomain: validatedData.subdomain,
      domain_type: 'subdomain',
      verification_method: 'cname',
      verification_token: verificationToken,
      dns_records: dnsRecords,
      status: 'active', // Subdomains are immediately active since we control the parent domain
      is_verified: true,
      ssl_status: 'active', // Assume SSL is available for subdomains
      verified_at: new Date()
    });

    await customDomain.save();

    const response = NextResponse.json({
      success: true,
      message: 'Subdomain created successfully',
      subdomain: {
        id: customDomain._id,
        subdomain: customDomain.subdomain,
        domain: customDomain.domain,
        status: customDomain.status,
        is_verified: customDomain.is_verified,
        ssl_status: customDomain.ssl_status,
        url: `https://${fullDomain}`
      }
    });

    return setSecurityHeaders(response);

  } catch (error) {
    console.error('Add subdomain error:', error);
    if (error instanceof z.ZodError) {
      throw createError.validation('Invalid subdomain data', error.errors.map(e => `${e.path.join('.')}: ${e.message}`));
    }
    if (error instanceof Error && error.message.includes('validation')) {
      throw error;
    }
    throw createError.internal('Failed to add subdomain');
  }
});

export const OPTIONS = async (request: NextRequest) => {
  const response = new NextResponse(null, { status: 200 });
  return setSecurityHeaders(response);
};