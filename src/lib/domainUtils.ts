import { v4 as uuidv4 } from 'uuid';
import dns from 'dns/promises';

export interface DomainValidation {
  valid: boolean;
  error?: string;
}

export interface DNSRecord {
  type: 'CNAME' | 'A' | 'TXT';
  name: string;
  value: string;
  ttl?: number;
}

export class DomainService {
  private appDomain: string;

  constructor() {
    this.appDomain = process.env.APP_DOMAIN || 'yourapp.com';
  }

  // Validate domain format
  validateDomain(domain: string): DomainValidation {
    const domainRegex = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

    if (!domain || domain.length < 4) {
      return { valid: false, error: 'Domain must be at least 4 characters long' };
    }

    if (domain.length > 253) {
      return { valid: false, error: 'Domain must be less than 253 characters' };
    }

    if (!domainRegex.test(domain)) {
      return { valid: false, error: 'Invalid domain format' };
    }

    // Check for reserved domains
    const reservedDomains = ['localhost', 'example.com', 'test.com', this.appDomain];
    if (reservedDomains.includes(domain.toLowerCase())) {
      return { valid: false, error: 'This domain is reserved' };
    }

    return { valid: true };
  }

  // Validate subdomain format
  validateSubdomain(subdomain: string): DomainValidation {
    const subdomainRegex = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/;

    if (!subdomain || subdomain.length < 3) {
      return { valid: false, error: 'Subdomain must be at least 3 characters long' };
    }

    if (subdomain.length > 63) {
      return { valid: false, error: 'Subdomain must be less than 63 characters' };
    }

    if (!subdomainRegex.test(subdomain)) {
      return { valid: false, error: 'Invalid subdomain format. Use only letters, numbers, and hyphens' };
    }

    // Check for reserved subdomains
    const reservedSubdomains = ['www', 'api', 'admin', 'app', 'mail', 'ftp', 'blog', 'shop', 'support'];
    if (reservedSubdomains.includes(subdomain.toLowerCase())) {
      return { valid: false, error: 'This subdomain is reserved' };
    }

    return { valid: true };
  }

  // Generate verification token
  generateVerificationToken(): string {
    return `verify-${uuidv4()}`;
  }

  // Generate DNS records for custom domain
  generateCustomDomainRecords(domain: string, verificationToken: string): DNSRecord[] {
    return [
      {
        type: 'CNAME',
        name: domain,
        value: `domains.${this.appDomain}`,
        ttl: 3600
      },
      {
        type: 'TXT',
        name: `_verification.${domain}`,
        value: verificationToken,
        ttl: 300
      }
    ];
  }

  // Generate DNS records for subdomain
  generateSubdomainRecords(subdomain: string, verificationToken: string): DNSRecord[] {
    const fullDomain = `${subdomain}.${this.appDomain}`;

    return [
      {
        type: 'CNAME',
        name: fullDomain,
        value: `subdomains.${this.appDomain}`,
        ttl: 3600
      },
      {
        type: 'TXT',
        name: `_verification.${fullDomain}`,
        value: verificationToken,
        ttl: 300
      }
    ];
  }

  // Verify domain ownership via DNS
  async verifyDomainOwnership(domain: string, verificationToken: string, method: 'cname' | 'txt'): Promise<boolean> {
    try {
      if (method === 'txt') {
        const txtRecords = await dns.resolveTxt(`_verification.${domain}`);
        const flatRecords = txtRecords.flat();
        return flatRecords.includes(verificationToken);
      }

      if (method === 'cname') {
        try {
          const cnameRecords = await dns.resolveCname(domain);
          const expectedTarget = `domains.${this.appDomain}`;
          return cnameRecords.some(record => record === expectedTarget);
        } catch (error) {
          // If CNAME fails, try A record
          try {
            const aRecords = await dns.resolve4(domain);
            // Check if A record points to our server IP
            const serverIP = process.env.SERVER_IP;
            return serverIP ? aRecords.includes(serverIP) : false;
          } catch {
            return false;
          }
        }
      }

      return false;
    } catch (error) {
      console.error('DNS verification error:', error);
      return false;
    }
  }

  // Check SSL certificate status
  async checkSSLStatus(domain: string): Promise<{ valid: boolean; issued_at?: Date; expires_at?: Date }> {
    try {
      // This would integrate with your SSL provider (Let's Encrypt, Cloudflare, etc.)
      // For now, we'll simulate the check
      const https = await import('https');
      const { promisify } = await import('util');

      return new Promise((resolve) => {
        const options = {
          hostname: domain,
          port: 443,
          method: 'HEAD',
          timeout: 5000,
        };

        const req = https.request(options, (res) => {
          const cert = (res.socket as any)?.getPeerCertificate();
          if (cert && cert.valid_from && cert.valid_to) {
            resolve({
              valid: true,
              issued_at: new Date(cert.valid_from),
              expires_at: new Date(cert.valid_to)
            });
          } else {
            resolve({ valid: false });
          }
        });

        req.on('error', () => {
          resolve({ valid: false });
        });

        req.on('timeout', () => {
          req.destroy();
          resolve({ valid: false });
        });

        req.end();
      });
    } catch (error) {
      console.error('SSL check error:', error);
      return { valid: false };
    }
  }

  // Extract domain from various formats
  extractDomain(input: string): string {
    // Remove protocol if present
    let domain = input.replace(/^https?:\/\//, '');

    // Remove www prefix
    domain = domain.replace(/^www\./, '');

    // Remove path and query params
    domain = domain.split('/')[0].split('?')[0];

    return domain.toLowerCase().trim();
  }

  // Check if domain is reachable
  async isDomainReachable(domain: string): Promise<boolean> {
    try {
      await dns.resolve(domain);
      return true;
    } catch {
      return false;
    }
  }

  // Get domain status summary
  async getDomainStatus(domain: string, verificationToken: string) {
    const isReachable = await this.isDomainReachable(domain);
    const dnsVerified = await this.verifyDomainOwnership(domain, verificationToken, 'txt');
    const cnameVerified = await this.verifyDomainOwnership(domain, verificationToken, 'cname');
    const sslStatus = await this.checkSSLStatus(domain);

    return {
      reachable: isReachable,
      dns_verified: dnsVerified,
      cname_verified: cnameVerified,
      ssl_active: sslStatus.valid,
      ssl_expires_at: sslStatus.expires_at,
      overall_status: (dnsVerified || cnameVerified) && sslStatus.valid ? 'active' : 'pending'
    };
  }
}

export const domainService = new DomainService();