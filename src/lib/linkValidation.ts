import validator from 'validator';

export interface LinkMetadata {
  title?: string;
  description?: string;
  favicon?: string;
  preview_image?: string;
  url?: string;
}

export class LinkValidator {
  static isValidUrl(url: string): boolean {
    return validator.isURL(url, {
      protocols: ['http', 'https'],
      require_protocol: true,
    });
  }

  static normalizeUrl(url: string): string {
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      return `https://${url}`;
    }
    return url;
  }

  static async fetchMetadata(url: string): Promise<LinkMetadata> {
    if (!this.isValidUrl(url)) {
      throw new Error('Invalid URL provided');
    }

    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'LinkTree-Bot/1.0 (Link Preview Generator)',
        },
        signal: AbortSignal.timeout(10000),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const html = await response.text();
      const metadata: LinkMetadata = {
        url: url,
      };

      // Extract title
      const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
      if (titleMatch) {
        metadata.title = titleMatch[1].trim();
      }

      // Extract Open Graph title (preferred over HTML title)
      const ogTitleMatch = html.match(/<meta[^>]+property="og:title"[^>]+content="([^"]*)"[^>]*>/i);
      if (ogTitleMatch) {
        metadata.title = ogTitleMatch[1].trim();
      }

      // Extract description
      const descMatch = html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"[^>]*>/i);
      if (descMatch) {
        metadata.description = descMatch[1].trim();
      }

      // Extract Open Graph description (preferred)
      const ogDescMatch = html.match(/<meta[^>]+property="og:description"[^>]+content="([^"]*)"[^>]*>/i);
      if (ogDescMatch) {
        metadata.description = ogDescMatch[1].trim();
      }

      // Extract favicon
      const faviconMatch = html.match(/<link[^>]+rel="(?:icon|shortcut icon)"[^>]+href="([^"]*)"[^>]*>/i);
      if (faviconMatch) {
        let faviconUrl = faviconMatch[1];
        if (faviconUrl.startsWith('//')) {
          faviconUrl = `https:${faviconUrl}`;
        } else if (faviconUrl.startsWith('/')) {
          const urlObj = new URL(url);
          faviconUrl = `${urlObj.protocol}//${urlObj.host}${faviconUrl}`;
        }
        metadata.favicon = faviconUrl;
      }

      // Extract Open Graph image
      const ogImageMatch = html.match(/<meta[^>]+property="og:image"[^>]+content="([^"]*)"[^>]*>/i);
      if (ogImageMatch) {
        let imageUrl = ogImageMatch[1];
        if (imageUrl.startsWith('//')) {
          imageUrl = `https:${imageUrl}`;
        } else if (imageUrl.startsWith('/')) {
          const urlObj = new URL(url);
          imageUrl = `${urlObj.protocol}//${urlObj.host}${imageUrl}`;
        }
        metadata.preview_image = imageUrl;
      }

      return metadata;
    } catch (error) {
      console.error('Error fetching metadata for URL:', url, error);
      throw new Error('Failed to fetch link metadata');
    }
  }

  static validateScheduleDates(startDate?: Date, endDate?: Date): string | null {
    if (!startDate && !endDate) {
      return null; // No scheduling, which is valid
    }

    if (startDate && !endDate) {
      return 'End date is required when start date is provided';
    }

    if (!startDate && endDate) {
      return 'Start date is required when end date is provided';
    }

    if (startDate && endDate) {
      if (startDate >= endDate) {
        return 'Start date must be before end date';
      }

      // Check if the end date is not too far in the past
      const now = new Date();
      if (endDate < now) {
        return 'End date cannot be in the past';
      }
    }

    return null;
  }

  static isLinkCurrentlyActive(link: {
    is_active: boolean;
    is_scheduled: boolean;
    scheduled_start?: Date;
    scheduled_end?: Date;
  }): boolean {
    if (!link.is_active) {
      return false;
    }

    if (!link.is_scheduled || !link.scheduled_start || !link.scheduled_end) {
      return true;
    }

    const now = new Date();
    return now >= link.scheduled_start && now <= link.scheduled_end;
  }
}