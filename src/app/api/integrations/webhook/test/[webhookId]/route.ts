import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import { Webhook } from '@/models/Webhook';
import { webhookService } from '@/lib/webhookService';
import { requirePremium } from '@/lib/premiumMiddleware';
import { rateLimits, corsHandler, setSecurityHeaders } from '@/lib/security';
import { asyncHandler, createError } from '@/lib/errors';

// POST - Test webhook endpoint
export const POST = asyncHandler(async (request: NextRequest, { params }: { params: { webhookId: string } }) => {
  // Handle CORS
  const corsResponse = corsHandler(request);
  if (corsResponse) return corsResponse;

  // Rate limiting (stricter for test endpoints)
  const rateLimitResponse = rateLimits.auth(request);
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
    });

    if (!webhook) {
      throw createError.notFound('Webhook');
    }

    if (!webhook.is_active) {
      throw createError.validation('Cannot test inactive webhook');
    }

    // Test the webhook
    const testResult = await webhookService.testWebhook(webhook);

    // Update webhook with test result
    webhook.last_triggered_at = new Date();
    if (testResult.success) {
      webhook.last_success_at = new Date();
      webhook.failure_count = 0;
    } else {
      webhook.last_failure_at = new Date();
      webhook.failure_count++;
    }

    await webhook.save();

    const response = NextResponse.json({
      success: true,
      message: testResult.success ? 'Webhook test successful' : 'Webhook test failed',
      test_result: {
        success: testResult.success,
        status_code: testResult.statusCode,
        error: testResult.error,
        timestamp: new Date().toISOString()
      }
    });

    return setSecurityHeaders(response);

  } catch (error) {
    console.error('Test webhook error:', error);
    if (error instanceof Error && error.message.includes('validation')) {
      throw error;
    }
    throw createError.internal('Failed to test webhook');
  }
});

export const OPTIONS = async (request: NextRequest) => {
  const response = new NextResponse(null, { status: 200 });
  return setSecurityHeaders(response);
};