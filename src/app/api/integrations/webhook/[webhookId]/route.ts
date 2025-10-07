import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import { Webhook, WebhookDelivery } from '@/models/Webhook';
import { webhookService } from '@/lib/webhookService';
import { requirePremium } from '@/lib/premiumMiddleware';
import { rateLimits, corsHandler, setSecurityHeaders } from '@/lib/security';
import { asyncHandler, createError } from '@/lib/errors';
import { z } from 'zod';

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

// GET - Get webhook details and recent deliveries
export const GET = asyncHandler(async (request: NextRequest, { params }: { params: { webhookId: string } }) => {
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
    const { webhookId } = params;

    if (!webhookId) {
      throw createError.validation('Webhook ID is required');
    }

    // Find webhook
    const webhook = await Webhook.findOne({
      _id: webhookId,
      user_id: user._id
    }).select('-secret_key');

    if (!webhook) {
      throw createError.notFound('Webhook');
    }

    // Get recent deliveries
    const url = new URL(request.url);
    const limit = Math.min(parseInt(url.searchParams.get('limit') || '20'), 100);
    const skip = Math.max(parseInt(url.searchParams.get('skip') || '0'), 0);

    const deliveries = await WebhookDelivery.find({
      webhook_id: webhookId
    })
    .sort({ created_at: -1 })
    .limit(limit)
    .skip(skip)
    .select('event_type status response_status error_message attempts delivered_at created_at next_retry_at');

    const totalDeliveries = await WebhookDelivery.countDocuments({
      webhook_id: webhookId
    });

    const response = NextResponse.json({
      success: true,
      webhook: {
        id: webhook._id,
        url: webhook.url,
        events: webhook.events,
        is_active: webhook.is_active,
        description: webhook.description,
        headers: webhook.headers,
        retry_count: webhook.retry_count,
        total_deliveries: webhook.total_deliveries,
        successful_deliveries: webhook.successful_deliveries,
        failure_count: webhook.failure_count,
        last_triggered_at: webhook.last_triggered_at,
        last_success_at: webhook.last_success_at,
        last_failure_at: webhook.last_failure_at,
        created_at: webhook.created_at,
        updated_at: webhook.updated_at,
        success_rate: webhook.total_deliveries > 0
          ? Math.round((webhook.successful_deliveries / webhook.total_deliveries) * 100)
          : 0
      },
      deliveries: {
        items: deliveries,
        total: totalDeliveries,
        limit,
        skip
      }
    });

    return setSecurityHeaders(response);

  } catch (error) {
    console.error('Get webhook error:', error);
    if (error instanceof Error && error.message.includes('validation')) {
      throw error;
    }
    throw createError.internal('Failed to get webhook details');
  }
});

// PUT - Update webhook
export const PUT = asyncHandler(async (request: NextRequest, { params }: { params: { webhookId: string } }) => {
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
    const { webhookId } = params;

    if (!webhookId) {
      throw createError.validation('Webhook ID is required');
    }

    const body = await request.json();
    const validatedData = updateWebhookSchema.parse(body);

    // Find webhook
    const webhook = await Webhook.findOne({
      _id: webhookId,
      user_id: user._id
    });

    if (!webhook) {
      throw createError.notFound('Webhook');
    }

    // Check if URL already exists for another webhook
    if (validatedData.url && validatedData.url !== webhook.url) {
      const existingWebhook = await Webhook.findOne({
        user_id: user._id,
        url: validatedData.url,
        _id: { $ne: webhookId }
      });

      if (existingWebhook) {
        throw createError.validation('A webhook with this URL already exists');
      }
    }

    // Update webhook
    if (validatedData.url) webhook.url = validatedData.url;
    if (validatedData.events) webhook.events = validatedData.events;
    if (validatedData.description !== undefined) webhook.description = validatedData.description;
    if (validatedData.headers) webhook.headers = validatedData.headers;
    if (validatedData.is_active !== undefined) webhook.is_active = validatedData.is_active;

    // Reset failure count if reactivating
    if (validatedData.is_active === true) {
      webhook.failure_count = 0;
    }

    await webhook.save();

    const response = NextResponse.json({
      success: true,
      message: 'Webhook updated successfully',
      webhook: {
        id: webhook._id,
        url: webhook.url,
        events: webhook.events,
        is_active: webhook.is_active,
        description: webhook.description,
        headers: webhook.headers,
        updated_at: webhook.updated_at
      }
    });

    return setSecurityHeaders(response);

  } catch (error) {
    console.error('Update webhook error:', error);
    if (error instanceof z.ZodError) {
      throw createError.validation('Invalid webhook data', error.errors.map(e => `${e.path.join('.')}: ${e.message}`));
    }
    if (error instanceof Error && error.message.includes('validation')) {
      throw error;
    }
    throw createError.internal('Failed to update webhook');
  }
});

// DELETE - Delete webhook
export const DELETE = asyncHandler(async (request: NextRequest, { params }: { params: { webhookId: string } }) => {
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
    const { webhookId } = params;

    if (!webhookId) {
      throw createError.validation('Webhook ID is required');
    }

    // Find and delete webhook
    const webhook = await Webhook.findOneAndDelete({
      _id: webhookId,
      user_id: user._id
    });

    if (!webhook) {
      throw createError.notFound('Webhook');
    }

    // Delete associated deliveries
    await WebhookDelivery.deleteMany({ webhook_id: webhookId });

    const response = NextResponse.json({
      success: true,
      message: 'Webhook deleted successfully'
    });

    return setSecurityHeaders(response);

  } catch (error) {
    console.error('Delete webhook error:', error);
    if (error instanceof Error && error.message.includes('validation')) {
      throw error;
    }
    throw createError.internal('Failed to delete webhook');
  }
});

export const OPTIONS = async (request: NextRequest) => {
  const response = new NextResponse(null, { status: 200 });
  return setSecurityHeaders(response);
};