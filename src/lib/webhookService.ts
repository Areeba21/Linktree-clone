import crypto from 'crypto';
import { Webhook, WebhookDelivery } from '@/models/Webhook';
import connectDB from '@/lib/database';

export interface WebhookEvent {
  event: string;
  data: Record<string, any>;
  user_id: string;
  timestamp: Date;
}

export class WebhookService {
  private maxRetries = 3;
  private retryDelays = [60, 300, 900]; // 1min, 5min, 15min in seconds

  // Generate webhook signature
  private generateSignature(payload: string, secret: string): string {
    return crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex');
  }

  // Calculate next retry time with exponential backoff
  private calculateNextRetry(attempts: number): Date {
    const delay = this.retryDelays[Math.min(attempts, this.retryDelays.length - 1)];
    return new Date(Date.now() + delay * 1000);
  }

  // Deliver webhook to endpoint
  private async deliverWebhook(
    webhook: any,
    delivery: any,
    payload: string
  ): Promise<{ success: boolean; statusCode?: number; responseBody?: string; error?: string }> {
    try {
      const signature = this.generateSignature(payload, webhook.secret_key);

      const headers = {
        'Content-Type': 'application/json',
        'X-Webhook-Signature': `sha256=${signature}`,
        'X-Webhook-Event': delivery.event_type,
        'X-Webhook-Delivery': delivery._id.toString(),
        'User-Agent': 'LinkTree-Webhooks/1.0',
        ...webhook.headers
      };

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      const response = await fetch(webhook.url, {
        method: 'POST',
        headers,
        body: payload,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      const responseBody = await response.text().catch(() => '');

      return {
        success: response.ok,
        statusCode: response.status,
        responseBody: responseBody.substring(0, 5000) // Limit response body size
      };

    } catch (error: any) {
      let errorMessage = 'Unknown error';

      if (error.name === 'AbortError') {
        errorMessage = 'Request timeout';
      } else if (error.code === 'ECONNREFUSED') {
        errorMessage = 'Connection refused';
      } else if (error.code === 'ENOTFOUND') {
        errorMessage = 'Host not found';
      } else if (error.message) {
        errorMessage = error.message;
      }

      return {
        success: false,
        error: errorMessage
      };
    }
  }

  // Send webhook event to all matching webhooks
  async sendWebhookEvent(event: WebhookEvent): Promise<void> {
    try {
      await connectDB();

      // Find all active webhooks for this user and event type
      const webhooks = await Webhook.findActiveWebhooksForEvent(event.user_id, event.event);

      if (webhooks.length === 0) {
        return;
      }

      // Create payload
      const payload = {
        event: event.event,
        data: event.data,
        user_id: event.user_id,
        timestamp: event.timestamp.toISOString(),
        webhook_id: null // Will be set per webhook
      };

      // Process each webhook
      for (const webhook of webhooks) {
        try {
          payload.webhook_id = webhook._id.toString();
          const payloadString = JSON.stringify(payload);

          // Create delivery record
          const delivery = new WebhookDelivery({
            webhook_id: webhook._id,
            event_type: event.event,
            payload: payload,
            status: 'pending',
            attempts: 1,
            created_at: new Date()
          });

          await delivery.save();

          // Attempt delivery
          const result = await this.deliverWebhook(webhook, delivery, payloadString);

          // Update delivery record
          delivery.status = result.success ? 'success' : 'failed';
          delivery.response_status = result.statusCode;
          delivery.response_body = result.responseBody;
          delivery.error_message = result.error;
          delivery.delivered_at = new Date();

          if (!result.success && delivery.attempts < this.maxRetries) {
            delivery.status = 'retrying';
            delivery.next_retry_at = this.calculateNextRetry(delivery.attempts);
          }

          await delivery.save();

          // Update webhook statistics
          webhook.total_deliveries++;
          webhook.last_triggered_at = new Date();

          if (result.success) {
            webhook.successful_deliveries++;
            webhook.last_success_at = new Date();
            webhook.failure_count = 0; // Reset failure count on success
          } else {
            webhook.failure_count++;
            webhook.last_failure_at = new Date();

            // Disable webhook if too many consecutive failures
            if (webhook.failure_count >= 10) {
              webhook.is_active = false;
              console.warn(`Webhook ${webhook._id} disabled due to too many failures`);
            }
          }

          await webhook.save();

        } catch (error) {
          console.error(`Error processing webhook ${webhook._id}:`, error);
        }
      }

    } catch (error) {
      console.error('Error sending webhook events:', error);
    }
  }

  // Retry failed webhook deliveries
  async retryFailedDeliveries(): Promise<void> {
    try {
      await connectDB();

      const pendingRetries = await WebhookDelivery.findPendingRetries();

      for (const delivery of pendingRetries) {
        try {
          const webhook = delivery.webhook_id;

          if (!webhook || !webhook.is_active) {
            delivery.status = 'failed';
            delivery.error_message = 'Webhook is inactive';
            await delivery.save();
            continue;
          }

          const payloadString = JSON.stringify(delivery.payload);
          const result = await this.deliverWebhook(webhook, delivery, payloadString);

          delivery.attempts++;
          delivery.status = result.success ? 'success' : 'failed';
          delivery.response_status = result.statusCode;
          delivery.response_body = result.responseBody;
          delivery.error_message = result.error;
          delivery.delivered_at = new Date();

          if (!result.success && delivery.attempts < this.maxRetries) {
            delivery.status = 'retrying';
            delivery.next_retry_at = this.calculateNextRetry(delivery.attempts);
          }

          await delivery.save();

          // Update webhook statistics
          webhook.total_deliveries++;
          webhook.last_triggered_at = new Date();

          if (result.success) {
            webhook.successful_deliveries++;
            webhook.last_success_at = new Date();
            webhook.failure_count = 0;
          } else {
            webhook.failure_count++;
            webhook.last_failure_at = new Date();

            if (webhook.failure_count >= 10) {
              webhook.is_active = false;
            }
          }

          await webhook.save();

        } catch (error) {
          console.error(`Error retrying delivery ${delivery._id}:`, error);
          delivery.status = 'failed';
          delivery.error_message = 'Retry failed';
          await delivery.save();
        }
      }

    } catch (error) {
      console.error('Error retrying failed deliveries:', error);
    }
  }

  // Validate webhook signature
  validateSignature(payload: string, signature: string, secret: string): boolean {
    try {
      const expectedSignature = this.generateSignature(payload, secret);
      const providedSignature = signature.replace('sha256=', '');

      return crypto.timingSafeEqual(
        Buffer.from(expectedSignature, 'hex'),
        Buffer.from(providedSignature, 'hex')
      );
    } catch {
      return false;
    }
  }

  // Test webhook endpoint
  async testWebhook(webhook: any): Promise<{ success: boolean; error?: string; statusCode?: number }> {
    const testPayload = {
      event: 'webhook.test',
      data: {
        message: 'This is a test webhook delivery',
        webhook_id: webhook._id.toString()
      },
      user_id: webhook.user_id.toString(),
      timestamp: new Date().toISOString(),
      webhook_id: webhook._id.toString()
    };

    const payloadString = JSON.stringify(testPayload);
    const result = await this.deliverWebhook(webhook, { event_type: 'webhook.test', _id: 'test' }, payloadString);

    return {
      success: result.success,
      error: result.error,
      statusCode: result.statusCode
    };
  }
}

export const webhookService = new WebhookService();

// Helper function to trigger webhook events from other parts of the application
export async function triggerWebhookEvent(eventType: string, data: Record<string, any>, userId: string): Promise<void> {
  const event: WebhookEvent = {
    event: eventType,
    data,
    user_id: userId,
    timestamp: new Date()
  };

  // Process asynchronously to avoid blocking the main request
  setImmediate(() => {
    webhookService.sendWebhookEvent(event).catch(error => {
      console.error('Webhook event processing failed:', error);
    });
  });
}