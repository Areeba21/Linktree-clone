import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import CustomDomain from '@/models/CustomDomain';
import { domainService } from '@/lib/domainUtils';
import { requirePremium } from '@/lib/premiumMiddleware';
import { rateLimits, corsHandler, setSecurityHeaders } from '@/lib/security';
import { asyncHandler, createError } from '@/lib/errors';

// POST - Verify domain ownership
export const POST = asyncHandler(async (request: NextRequest, { params }: { params: { domainId: string } }) => {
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
    const { domainId } = params;

    if (!domainId) {
      throw createError.validation('Domain ID is required');
    }

    // Find the domain
    const domain = await CustomDomain.findOne({
      _id: domainId,
      user_id: user._id
    });

    if (!domain) {
      throw createError.notFound('Domain');
    }

    if (domain.domain_type === 'subdomain') {
      throw createError.validation('Subdomains are automatically verified');
    }

    if (domain.is_verified) {
      const response = NextResponse.json({
        success: true,
        message: 'Domain is already verified',
        domain: {
          id: domain._id,
          domain: domain.domain,
          is_verified: domain.is_verified,
          status: domain.status,
          verified_at: domain.verified_at
        }
      });

      return setSecurityHeaders(response);
    }

    // Perform verification
    const isVerified = await domainService.verifyDomainOwnership(
      domain.domain,
      domain.verification_token,
      domain.verification_method as 'cname' | 'txt'
    );

    if (!isVerified) {
      // Update last checked time
      domain.last_checked_at = new Date();
      await domain.save();

      throw createError.validation('Domain verification failed. Please ensure DNS records are properly configured and propagated.');
    }

    // Check SSL status
    const sslStatus = await domainService.checkSSLStatus(domain.domain);

    // Update domain verification status
    domain.is_verified = true;
    domain.verified_at = new Date();
    domain.last_checked_at = new Date();
    domain.status = 'active';
    domain.ssl_status = sslStatus.valid ? 'active' : 'pending';

    if (sslStatus.valid && sslStatus.issued_at) {
      domain.ssl_issued_at = sslStatus.issued_at;
    }

    await domain.save();

    const response = NextResponse.json({
      success: true,
      message: 'Domain verified successfully',
      domain: {
        id: domain._id,
        domain: domain.domain,
        is_verified: domain.is_verified,
        status: domain.status,
        ssl_status: domain.ssl_status,
        verified_at: domain.verified_at,
        ssl_expires_at: sslStatus.expires_at
      }
    });

    return setSecurityHeaders(response);

  } catch (error) {
    console.error('Domain verification error:', error);
    if (error instanceof Error && error.message.includes('validation')) {
      throw error;
    }
    throw createError.internal('Failed to verify domain');
  }
});

// GET - Check domain status
export const GET = asyncHandler(async (request: NextRequest, { params }: { params: { domainId: string } }) => {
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
    const { domainId } = params;

    if (!domainId) {
      throw createError.validation('Domain ID is required');
    }

    // Find the domain
    const domain = await CustomDomain.findOne({
      _id: domainId,
      user_id: user._id
    });

    if (!domain) {
      throw createError.notFound('Domain');
    }

    // Get comprehensive domain status
    let domainStatus = null;

    if (domain.domain_type === 'custom' && !domain.is_verified) {
      domainStatus = await domainService.getDomainStatus(domain.domain, domain.verification_token);
    }

    const response = NextResponse.json({
      success: true,
      domain: {
        id: domain._id,
        domain: domain.domain,
        subdomain: domain.subdomain,
        domain_type: domain.domain_type,
        is_verified: domain.is_verified,
        status: domain.status,
        ssl_status: domain.ssl_status,
        verification_method: domain.verification_method,
        dns_records: domain.dns_records,
        created_at: domain.created_at,
        verified_at: domain.verified_at,
        last_checked_at: domain.last_checked_at,
        ...(domainStatus && { live_status: domainStatus })
      }
    });

    return setSecurityHeaders(response);

  } catch (error) {
    console.error('Get domain status error:', error);
    throw createError.internal('Failed to get domain status');
  }
});

export const OPTIONS = async (request: NextRequest) => {
  const response = new NextResponse(null, { status: 200 });
  return setSecurityHeaders(response);
};