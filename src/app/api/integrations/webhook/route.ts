import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import { Webhook, WebhookDelivery } from '@/models/Webhook';
import { webhookService } from '@/lib/webhookService';
import { requirePremium } from '@/lib/premiumMiddleware';
import { rateLimits, corsHandler, setSecurityHeaders } from '@/lib/security';
import { asyncHandler, createError } from '@/lib/errors';
import { z } from 'zod';
import crypto from 'crypto';

const createWebhookSchema = z.object({
  url: z.string()
    .url('Invalid URL format')
    .refine(url => url.startsWith('http://') || url.startsWith('https://'), 'URL must start with http:// or https://'),
  events: z.array(z.enum([
    'link.created',
    'link.updated',
    'link.deleted',
    'link.clicked',
    'profile.updated',
    'user.upgraded',
    'user.downgraded',
    'domain.verified',
    'analytics.exported'
  ])).min(1, 'At least one event must be selected'),
  description: z.string().max(500, 'Description must be less than 500 characters').optional(),
  headers: z.record(z.string()).optional()
});

const updateWebhookSchema = z.object({
  url: z.string().url('Invalid URL format').optional(),
  events: z.array(z.enum([
    'link.created',
    'link.updated',
    'link.deleted',
    'link.clicked',
    'profile.updated',
    'user.upgraded',
    'user.downgraded',
    'domain.verified',
    'analytics.exported'
  ])).min(1, 'At least one event must be selected').optional(),
  description: z.string().max(500, 'Description must be less than 500 characters').optional(),
  headers: z.record(z.string()).optional(),
  is_active: z.boolean().optional()
});

// GET - List user's webhooks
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
    const webhooks = await Webhook.find({ user_id: user._id })
      .sort({ created_at: -1 })
      .select('-secret_key'); // Don't expose secret key in list

    const response = NextResponse.json({
      success: true,
      webhooks: webhooks.map(webhook => ({
        id: webhook._id,
        url: webhook.url,
        events: webhook.events,
        is_active: webhook.is_active,
        description: webhook.description,
        headers: webhook.headers,
        total_deliveries: webhook.total_deliveries,
        successful_deliveries: webhook.successful_deliveries,
        failure_count: webhook.failure_count,
        last_triggered_at: webhook.last_triggered_at,
        last_success_at: webhook.last_success_at,
        last_failure_at: webhook.last_failure_at,
        created_at: webhook.created_at,
        updated_at: webhook.updated_at
      }))
    });

    return setSecurityHeaders(response);

  } catch (error) {
    console.error('Get webhooks error:', error);
    throw createError.internal('Failed to retrieve webhooks');
  }
});

// POST - Create new webhook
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
    const validatedData = createWebhookSchema.parse(body);

    // Check webhook limit (max 5 webhooks per user)
    const existingWebhooks = await Webhook.countDocuments({ user_id: user._id });
    if (existingWebhooks >= 5) {
      throw createError.validation('Maximum of 5 webhooks allowed per account');
    }

    // Check if URL already exists for this user
    const existingWebhook = await Webhook.findOne({
      user_id: user._id,
      url: validatedData.url
    });

    if (existingWebhook) {
      throw createError.validation('A webhook with this URL already exists');
    }

    // Generate secret key
    const secretKey = crypto.randomBytes(32).toString('hex');

    // Create webhook
    const webhook = new Webhook({
      user_id: user._id,
      url: validatedData.url,
      events: validatedData.events,
      description: validatedData.description || '',
      headers: validatedData.headers || {},
      secret_key: secretKey,
      is_active: true,
      retry_count: 3,
      failure_count: 0,
      total_deliveries: 0,
      successful_deliveries: 0
    });

    await webhook.save();

    // Test the webhook endpoint
    const testResult = await webhookService.testWebhook(webhook);

    const response = NextResponse.json({
      success: true,
      message: 'Webhook created successfully',
      webhook: {
        id: webhook._id,
        url: webhook.url,
        events: webhook.events,
        description: webhook.description,
        headers: webhook.headers,
        secret_key: secretKey, // Only show secret key on creation
        is_active: webhook.is_active,
        created_at: webhook.created_at,
        test_result: testResult
      }
    });

    return setSecurityHeaders(response);

  } catch (error) {
    console.error('Create webhook error:', error);
    if (error instanceof z.ZodError) {
      throw createError.validation('Invalid webhook data', error.errors.map(e => `${e.path.join('.')}: ${e.message}`));
    }
    if (error instanceof Error && error.message.includes('validation')) {
      throw error;
    }
    throw createError.internal('Failed to create webhook');
  }
});

export const OPTIONS = async (request: NextRequest) => {
  const response = new NextResponse(null, { status: 200 });
  return setSecurityHeaders(response);
};