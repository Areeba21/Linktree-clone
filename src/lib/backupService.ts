import connectDB from '@/lib/database';
import User from '@/models/User';
import Link from '@/models/Link';
import ClickAnalytics from '@/models/ClickAnalytics';
import CustomDomain from '@/models/CustomDomain';
import { Webhook } from '@/models/Webhook';
import { createWriteStream } from 'fs';
import { writeFile } from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

export interface BackupData {
  user: any;
  links: any[];
  domains: any[];
  webhooks: any[];
  analytics_summary: {
    total_clicks: number;
    date_range: {
      start: Date;
      end: Date;
    };
    top_links: any[];
  };
  export_info: {
    version: string;
    exported_at: Date;
    exported_by: string;
    format: string;
  };
}

export interface ImportResult {
  success: boolean;
  imported: {
    links: number;
    domains: number;
    webhooks: number;
  };
  skipped: {
    links: number;
    domains: number;
    webhooks: number;
  };
  errors: string[];
}

export class BackupService {
  private backupDir: string;

  constructor() {
    this.backupDir = path.join(process.cwd(), 'backups');
  }

  // Create comprehensive backup for user
  async createBackup(userId: string): Promise<BackupData> {
    try {
      await connectDB();

      // Get user data (excluding sensitive fields)
      const user = await User.findById(userId).select('-password_hash -password_reset_token -email_verification_token');
      if (!user) {
        throw new Error('User not found');
      }

      // Get all user links
      const links = await Link.find({ user_id: userId }).lean();

      // Get custom domains
      const domains = await CustomDomain.find({ user_id: userId }).select('-verification_token').lean();

      // Get webhooks (excluding secret keys)
      const webhooks = await Webhook.find({ user_id: userId }).select('-secret_key').lean();

      // Get analytics summary
      const linkIds = links.map(link => link._id);
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

      const [totalClicks, topLinks] = await Promise.all([
        ClickAnalytics.countDocuments({ link_id: { $in: linkIds } }),
        ClickAnalytics.aggregate([
          { $match: { link_id: { $in: linkIds }, clicked_at: { $gte: thirtyDaysAgo } } },
          { $group: { _id: '$link_id', clicks: { $sum: 1 } } },
          { $sort: { clicks: -1 } },
          { $limit: 10 },
          {
            $lookup: {
              from: 'links',
              localField: '_id',
              foreignField: '_id',
              as: 'link_info'
            }
          },
          {
            $project: {
              link_id: '$_id',
              clicks: 1,
              title: { $arrayElemAt: ['$link_info.title', 0] },
              url: { $arrayElemAt: ['$link_info.url', 0] }
            }
          }
        ])
      ]);

      const backupData: BackupData = {
        user: user.toObject(),
        links: links,
        domains: domains,
        webhooks: webhooks,
        analytics_summary: {
          total_clicks: totalClicks,
          date_range: {
            start: thirtyDaysAgo,
            end: new Date()
          },
          top_links: topLinks
        },
        export_info: {
          version: '1.0',
          exported_at: new Date(),
          exported_by: userId,
          format: 'json'
        }
      };

      return backupData;

    } catch (error) {
      console.error('Backup creation error:', error);
      throw new Error('Failed to create backup');
    }
  }

  // Export backup as JSON
  async exportAsJSON(userId: string): Promise<{ success: boolean; data?: BackupData; error?: string }> {
    try {
      const backupData = await this.createBackup(userId);
      return { success: true, data: backupData };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  // Export backup as CSV files
  async exportAsCSV(userId: string): Promise<{ success: boolean; files?: string[]; error?: string }> {
    try {
      const backupData = await this.createBackup(userId);
      const files: string[] = [];

      // Create CSV for links
      if (backupData.links.length > 0) {
        const linksCsv = this.generateLinksCSV(backupData.links);
        const linksFilename = `links_${userId}_${Date.now()}.csv`;
        const linksPath = path.join(this.backupDir, linksFilename);
        await writeFile(linksPath, linksCsv);
        files.push(linksFilename);
      }

      // Create CSV for domains
      if (backupData.domains.length > 0) {
        const domainsCsv = this.generateDomainsCSV(backupData.domains);
        const domainsFilename = `domains_${userId}_${Date.now()}.csv`;
        const domainsPath = path.join(this.backupDir, domainsFilename);
        await writeFile(domainsPath, domainsCsv);
        files.push(domainsFilename);
      }

      // Create CSV for webhooks
      if (backupData.webhooks.length > 0) {
        const webhooksCsv = this.generateWebhooksCSV(backupData.webhooks);
        const webhooksFilename = `webhooks_${userId}_${Date.now()}.csv`;
        const webhooksPath = path.join(this.backupDir, webhooksFilename);
        await writeFile(webhooksPath, webhooksCsv);
        files.push(webhooksFilename);
      }

      return { success: true, files };

    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  // Import backup data
  async importBackup(userId: string, backupData: any, options: {
    overwrite?: boolean;
    skipDuplicates?: boolean;
  } = {}): Promise<ImportResult> {
    const result: ImportResult = {
      success: false,
      imported: { links: 0, domains: 0, webhooks: 0 },
      skipped: { links: 0, domains: 0, webhooks: 0 },
      errors: []
    };

    try {
      await connectDB();

      // Validate backup data structure
      if (!this.validateBackupData(backupData)) {
        result.errors.push('Invalid backup data format');
        return result;
      }

      // Import links
      if (backupData.links && Array.isArray(backupData.links)) {
        const linkResult = await this.importLinks(userId, backupData.links, options);
        result.imported.links = linkResult.imported;
        result.skipped.links = linkResult.skipped;
        result.errors.push(...linkResult.errors);
      }

      // Import domains (premium feature)
      if (backupData.domains && Array.isArray(backupData.domains)) {
        const domainResult = await this.importDomains(userId, backupData.domains, options);
        result.imported.domains = domainResult.imported;
        result.skipped.domains = domainResult.skipped;
        result.errors.push(...domainResult.errors);
      }

      // Import webhooks (premium feature)
      if (backupData.webhooks && Array.isArray(backupData.webhooks)) {
        const webhookResult = await this.importWebhooks(userId, backupData.webhooks, options);
        result.imported.webhooks = webhookResult.imported;
        result.skipped.webhooks = webhookResult.skipped;
        result.errors.push(...webhookResult.errors);
      }

      result.success = true;
      return result;

    } catch (error: any) {
      result.errors.push(`Import failed: ${error.message}`);
      return result;
    }
  }

  // Validate backup data structure
  private validateBackupData(data: any): boolean {
    try {
      return (
        data &&
        typeof data === 'object' &&
        data.export_info &&
        data.export_info.version &&
        (data.links || data.domains || data.webhooks)
      );
    } catch {
      return false;
    }
  }

  // Import links
  private async importLinks(userId: string, links: any[], options: any) {
    let imported = 0;
    let skipped = 0;
    const errors: string[] = [];

    for (const linkData of links) {
      try {
        // Check if link already exists
        const existingLink = await Link.findOne({
          user_id: userId,
          url: linkData.url
        });

        if (existingLink) {
          if (options.overwrite) {
            await Link.findByIdAndUpdate(existingLink._id, {
              title: linkData.title,
              description: linkData.description,
              category: linkData.category,
              is_active: linkData.is_active
            });
            imported++;
          } else {
            skipped++;
          }
          continue;
        }

        // Create new link
        const newLink = new Link({
          user_id: userId,
          title: linkData.title,
          url: linkData.url,
          description: linkData.description,
          category: linkData.category,
          order_index: linkData.order_index || 0,
          is_active: linkData.is_active !== false
        });

        await newLink.save();
        imported++;

      } catch (error: any) {
        errors.push(`Failed to import link "${linkData.title}": ${error.message}`);
      }
    }

    return { imported, skipped, errors };
  }

  // Import domains
  private async importDomains(userId: string, domains: any[], options: any) {
    let imported = 0;
    let skipped = 0;
    const errors: string[] = [];

    for (const domainData of domains) {
      try {
        // Check if domain already exists
        const existingDomain = await CustomDomain.findOne({
          domain: domainData.domain
        });

        if (existingDomain) {
          skipped++;
          continue;
        }

        // Only import if it was the user's domain
        if (domainData.user_id.toString() === userId) {
          const newDomain = new CustomDomain({
            user_id: userId,
            domain: domainData.domain,
            subdomain: domainData.subdomain,
            domain_type: domainData.domain_type,
            verification_method: domainData.verification_method,
            verification_token: uuidv4(), // Generate new token
            status: 'pending', // Reset status
            is_verified: false // Reset verification
          });

          await newDomain.save();
          imported++;
        } else {
          skipped++;
        }

      } catch (error: any) {
        errors.push(`Failed to import domain "${domainData.domain}": ${error.message}`);
      }
    }

    return { imported, skipped, errors };
  }

  // Import webhooks
  private async importWebhooks(userId: string, webhooks: any[], options: any) {
    let imported = 0;
    let skipped = 0;
    const errors: string[] = [];

    for (const webhookData of webhooks) {
      try {
        // Check if webhook already exists
        const existingWebhook = await Webhook.findOne({
          user_id: userId,
          url: webhookData.url
        });

        if (existingWebhook) {
          if (options.overwrite) {
            await Webhook.findByIdAndUpdate(existingWebhook._id, {
              events: webhookData.events,
              description: webhookData.description,
              headers: webhookData.headers,
              is_active: false // Disable on import for security
            });
            imported++;
          } else {
            skipped++;
          }
          continue;
        }

        // Create new webhook
        const newWebhook = new Webhook({
          user_id: userId,
          url: webhookData.url,
          events: webhookData.events,
          description: webhookData.description,
          headers: webhookData.headers || {},
          secret_key: uuidv4(), // Generate new secret
          is_active: false, // Disable on import for security
          retry_count: 3
        });

        await newWebhook.save();
        imported++;

      } catch (error: any) {
        errors.push(`Failed to import webhook "${webhookData.url}": ${error.message}`);
      }
    }

    return { imported, skipped, errors };
  }

  // Generate CSV for links
  private generateLinksCSV(links: any[]): string {
    const headers = ['title', 'url', 'description', 'category', 'order_index', 'is_active', 'clicks_count', 'created_at'];
    const rows = links.map(link => [
      this.escapeCsvValue(link.title),
      this.escapeCsvValue(link.url),
      this.escapeCsvValue(link.description || ''),
      this.escapeCsvValue(link.category || ''),
      link.order_index || 0,
      link.is_active,
      link.clicks_count || 0,
      link.created_at
    ]);

    return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  }

  // Generate CSV for domains
  private generateDomainsCSV(domains: any[]): string {
    const headers = ['domain', 'subdomain', 'domain_type', 'status', 'is_verified', 'created_at'];
    const rows = domains.map(domain => [
      this.escapeCsvValue(domain.domain),
      this.escapeCsvValue(domain.subdomain || ''),
      domain.domain_type,
      domain.status,
      domain.is_verified,
      domain.created_at
    ]);

    return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  }

  // Generate CSV for webhooks
  private generateWebhooksCSV(webhooks: any[]): string {
    const headers = ['url', 'events', 'description', 'is_active', 'total_deliveries', 'successful_deliveries', 'created_at'];
    const rows = webhooks.map(webhook => [
      this.escapeCsvValue(webhook.url),
      this.escapeCsvValue(webhook.events.join(';')),
      this.escapeCsvValue(webhook.description || ''),
      webhook.is_active,
      webhook.total_deliveries || 0,
      webhook.successful_deliveries || 0,
      webhook.created_at
    ]);

    return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  }

  // Escape CSV values
  private escapeCsvValue(value: string): string {
    if (typeof value !== 'string') return value;
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  }
}

export const backupService = new BackupService();