import ClickAnalytics from '@/models/ClickAnalytics';
import mongoose from 'mongoose';

/**
 * Analytics query optimization utilities
 */

export interface QueryOptions {
  limit?: number;
  skip?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  useIndex?: string[];
  allowDiskUse?: boolean;
}

export interface AggregationOptions extends QueryOptions {
  explain?: boolean;
  batchSize?: number;
}

/**
 * Optimized query builder for analytics
 */
export class AnalyticsQueryBuilder {
  private filter: any = {};
  private options: QueryOptions = {};

  constructor(private linkIds: string[]) {
    this.filter.link_id = { $in: linkIds.map(id => new mongoose.Types.ObjectId(id)) };
  }

  /**
   * Add date range filter
   */
  dateRange(startDate?: Date, endDate?: Date): this {
    if (startDate || endDate) {
      this.filter.clicked_at = {};
      if (startDate) this.filter.clicked_at.$gte = startDate;
      if (endDate) this.filter.clicked_at.$lte = endDate;
    }
    return this;
  }

  /**
   * Filter by country
   */
  country(countries: string[]): this {
    if (countries.length > 0) {
      this.filter.country = { $in: countries };
    }
    return this;
  }

  /**
   * Filter by device type
   */
  deviceType(devices: string[]): this {
    if (devices.length > 0) {
      this.filter.device_type = { $in: devices };
    }
    return this;
  }

  /**
   * Exclude bots
   */
  excludeBots(): this {
    this.filter.is_bot = { $ne: true };
    return this;
  }

  /**
   * Filter by specific link
   */
  linkId(linkId: string): this {
    this.filter.link_id = new mongoose.Types.ObjectId(linkId);
    return this;
  }

  /**
   * Add UTM campaign filter
   */
  campaign(source?: string, medium?: string, campaign?: string): this {
    if (source || medium || campaign) {
      const utmFilter: any = {};
      if (source) utmFilter.utm_source = source;
      if (medium) utmFilter.utm_medium = medium;
      if (campaign) utmFilter.utm_campaign = campaign;
      Object.assign(this.filter, utmFilter);
    }
    return this;
  }

  /**
   * Set query options
   */
  setOptions(options: QueryOptions): this {
    this.options = { ...this.options, ...options };
    return this;
  }

  /**
   * Get the built filter
   */
  getFilter(): any {
    return this.filter;
  }

  /**
   * Execute aggregation pipeline
   */
  async aggregate(pipeline: any[], options?: AggregationOptions): Promise<any[]> {
    const finalPipeline = [{ $match: this.filter }, ...pipeline];

    const aggregateOptions: any = {};
    if (options?.allowDiskUse) aggregateOptions.allowDiskUse = true;
    if (options?.batchSize) aggregateOptions.cursor = { batchSize: options.batchSize };

    const result = ClickAnalytics.aggregate(finalPipeline, aggregateOptions);

    if (options?.explain) {
      return result.explain();
    }

    return result.exec();
  }

  /**
   * Execute optimized find query
   */
  async find(projection?: any): Promise<any[]> {
    let query = ClickAnalytics.find(this.filter, projection);

    if (this.options.sortBy) {
      const sortObj: any = {};
      sortObj[this.options.sortBy] = this.options.sortOrder === 'desc' ? -1 : 1;
      query = query.sort(sortObj);
    }

    if (this.options.skip) query = query.skip(this.options.skip);
    if (this.options.limit) query = query.limit(this.options.limit);

    return query.lean().exec();
  }

  /**
   * Execute count query
   */
  async count(): Promise<number> {
    return ClickAnalytics.countDocuments(this.filter);
  }

  /**
   * Get distinct values for a field
   */
  async distinct(field: string): Promise<any[]> {
    return ClickAnalytics.distinct(field, this.filter);
  }
}

/**
 * Pre-built optimized aggregation pipelines
 */
export class OptimizedPipelines {
  /**
   * Get geographic analytics with optimized indexes
   */
  static getGeographicAnalytics(limit: number = 50): any[] {
    return [
      {
        $match: {
          country: { $exists: true, $ne: null, $ne: '' }
        }
      },
      {
        $group: {
          _id: {
            country: '$country',
            country_code: '$country_code'
          },
          clicks: { $sum: 1 },
          unique_visitors: { $addToSet: '$ip_address' },
          cities: {
            $addToSet: {
              $cond: [
                { $and: [{ $ne: ['$city', null] }, { $ne: ['$city', ''] }] },
                '$city',
                null
              ]
            }
          }
        }
      },
      {
        $project: {
          country: '$_id.country',
          country_code: '$_id.country_code',
          clicks: 1,
          unique_visitors: { $size: '$unique_visitors' },
          cities: {
            $filter: {
              input: '$cities',
              cond: { $ne: ['$$this', null] }
            }
          },
          _id: 0
        }
      },
      { $sort: { clicks: -1 } },
      { $limit: limit }
    ];
  }

  /**
   * Get time series data with optimized grouping
   */
  static getTimeSeriesAnalytics(groupBy: 'hour' | 'day' | 'week' | 'month'): any[] {
    let dateGrouping: any;

    switch (groupBy) {
      case 'hour':
        dateGrouping = {
          year: { $year: '$clicked_at' },
          month: { $month: '$clicked_at' },
          day: { $dayOfMonth: '$clicked_at' },
          hour: { $hour: '$clicked_at' }
        };
        break;
      case 'week':
        dateGrouping = {
          year: { $year: '$clicked_at' },
          week: { $week: '$clicked_at' }
        };
        break;
      case 'month':
        dateGrouping = {
          year: { $year: '$clicked_at' },
          month: { $month: '$clicked_at' }
        };
        break;
      default: // day
        dateGrouping = {
          year: { $year: '$clicked_at' },
          month: { $month: '$clicked_at' },
          day: { $dayOfMonth: '$clicked_at' }
        };
    }

    return [
      {
        $group: {
          _id: dateGrouping,
          clicks: { $sum: 1 },
          unique_visitors: { $addToSet: '$ip_address' },
          devices: { $addToSet: '$device_type' },
          countries: { $addToSet: '$country' }
        }
      },
      {
        $project: {
          date: '$_id',
          clicks: 1,
          unique_visitors: { $size: '$unique_visitors' },
          device_variety: { $size: '$devices' },
          country_variety: { $size: '$countries' },
          _id: 0
        }
      },
      { $sort: { date: 1 } }
    ];
  }

  /**
   * Get device analytics with browser breakdown
   */
  static getDeviceAnalytics(): any[] {
    return [
      {
        $group: {
          _id: {
            device_type: '$device_type',
            browser_name: '$browser_name',
            os_name: '$os_name'
          },
          clicks: { $sum: 1 },
          unique_visitors: { $addToSet: '$ip_address' }
        }
      },
      {
        $group: {
          _id: '$_id.device_type',
          total_clicks: { $sum: '$clicks' },
          total_unique_visitors: { $sum: { $size: '$unique_visitors' } },
          browsers: {
            $push: {
              browser: '$_id.browser_name',
              os: '$_id.os_name',
              clicks: '$clicks',
              unique_visitors: { $size: '$unique_visitors' }
            }
          }
        }
      },
      {
        $project: {
          device_type: '$_id',
          total_clicks: 1,
          total_unique_visitors: 1,
          top_browsers: {
            $slice: [
              { $sortArray: { input: '$browsers', sortBy: { clicks: -1 } } },
              5
            ]
          },
          _id: 0
        }
      },
      { $sort: { total_clicks: -1 } }
    ];
  }

  /**
   * Get campaign performance analytics
   */
  static getCampaignAnalytics(): any[] {
    return [
      {
        $match: {
          $or: [
            { utm_source: { $exists: true, $ne: null, $ne: '' } },
            { utm_medium: { $exists: true, $ne: null, $ne: '' } },
            { utm_campaign: { $exists: true, $ne: null, $ne: '' } }
          ]
        }
      },
      {
        $group: {
          _id: {
            source: '$utm_source',
            medium: '$utm_medium',
            campaign: '$utm_campaign'
          },
          clicks: { $sum: 1 },
          unique_visitors: { $addToSet: '$ip_address' },
          countries: { $addToSet: '$country' },
          devices: { $addToSet: '$device_type' }
        }
      },
      {
        $project: {
          utm_source: '$_id.source',
          utm_medium: '$_id.medium',
          utm_campaign: '$_id.campaign',
          clicks: 1,
          unique_visitors: { $size: '$unique_visitors' },
          geographic_reach: { $size: '$countries' },
          device_reach: { $size: '$devices' },
          ctr: { $divide: ['$unique_visitors', '$clicks'] },
          _id: 0
        }
      },
      { $sort: { clicks: -1 } }
    ];
  }

  /**
   * Get funnel analytics for user journey
   */
  static getFunnelAnalytics(): any[] {
    return [
      {
        $group: {
          _id: '$ip_address',
          sessions: {
            $push: {
              timestamp: '$clicked_at',
              link_id: '$link_id',
              referrer: '$referrer'
            }
          },
          total_clicks: { $sum: 1 },
          first_click: { $min: '$clicked_at' },
          last_click: { $max: '$clicked_at' }
        }
      },
      {
        $project: {
          visitor_id: '$_id',
          session_duration: {
            $subtract: ['$last_click', '$first_click']
          },
          click_count: '$total_clicks',
          entry_point: { $arrayElemAt: ['$sessions.referrer', 0] },
          journey_length: { $size: '$sessions' },
          _id: 0
        }
      },
      {
        $group: {
          _id: null,
          avg_session_duration: { $avg: '$session_duration' },
          avg_clicks_per_session: { $avg: '$click_count' },
          total_unique_visitors: { $sum: 1 },
          bounce_rate: {
            $avg: {
              $cond: [{ $eq: ['$click_count', 1] }, 1, 0]
            }
          }
        }
      }
    ];
  }
}

/**
 * Analytics caching utilities
 */
export class AnalyticsCache {
  private static cache = new Map<string, { data: any; expiry: number }>();

  /**
   * Generate cache key from filter and options
   */
  static generateKey(filter: any, options?: any): string {
    return Buffer.from(JSON.stringify({ filter, options })).toString('base64');
  }

  /**
   * Get cached result
   */
  static get(key: string): any | null {
    const cached = this.cache.get(key);
    if (cached && cached.expiry > Date.now()) {
      return cached.data;
    }
    if (cached) {
      this.cache.delete(key);
    }
    return null;
  }

  /**
   * Set cached result with TTL
   */
  static set(key: string, data: any, ttlMinutes: number = 15): void {
    const expiry = Date.now() + (ttlMinutes * 60 * 1000);
    this.cache.set(key, { data, expiry });
  }

  /**
   * Clear expired cache entries
   */
  static cleanup(): void {
    const now = Date.now();
    for (const [key, value] of this.cache.entries()) {
      if (value.expiry <= now) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Clear all cache
   */
  static clear(): void {
    this.cache.clear();
  }
}

/**
 * Performance monitoring utilities
 */
export class AnalyticsPerformance {
  /**
   * Monitor query execution time
   */
  static async timeQuery<T>(
    queryName: string,
    queryFn: () => Promise<T>
  ): Promise<{ result: T; executionTime: number }> {
    const startTime = performance.now();

    try {
      const result = await queryFn();
      const executionTime = performance.now() - startTime;

      console.log(`Analytics Query [${queryName}]: ${executionTime.toFixed(2)}ms`);

      return { result, executionTime };
    } catch (error) {
      const executionTime = performance.now() - startTime;
      console.error(`Analytics Query [${queryName}] Failed after ${executionTime.toFixed(2)}ms:`, error);
      throw error;
    }
  }

  /**
   * Get database query statistics
   */
  static async getQueryStats(collection: string = 'advanced_analytics'): Promise<any> {
    try {
      // This would require proper MongoDB admin access
      return {
        collection,
        note: 'Query statistics require MongoDB admin access'
      };
    } catch (error) {
      console.error('Failed to get query stats:', error);
      return null;
    }
  }
}

/**
 * Batch processing for large analytics operations
 */
export class AnalyticsBatchProcessor {
  /**
   * Process analytics in batches to avoid memory issues
   */
  static async processBatch<T>(
    filter: any,
    processor: (batch: any[]) => Promise<T[]>,
    batchSize: number = 1000
  ): Promise<T[]> {
    const results: T[] = [];
    let skip = 0;
    let hasMore = true;

    while (hasMore) {
      const batch = await ClickAnalytics.find(filter)
        .skip(skip)
        .limit(batchSize)
        .lean()
        .exec();

      if (batch.length === 0) {
        hasMore = false;
        break;
      }

      const batchResults = await processor(batch);
      results.push(...batchResults);

      skip += batchSize;
      hasMore = batch.length === batchSize;
    }

    return results;
  }

  /**
   * Export large datasets in chunks
   */
  static async* exportBatches(
    filter: any,
    batchSize: number = 5000
  ): AsyncGenerator<any[], void, unknown> {
    let skip = 0;
    let hasMore = true;

    while (hasMore) {
      const batch = await ClickAnalytics.find(filter)
        .skip(skip)
        .limit(batchSize)
        .lean()
        .exec();

      if (batch.length === 0) {
        break;
      }

      yield batch;

      skip += batchSize;
      hasMore = batch.length === batchSize;
    }
  }
}

// Auto-cleanup cache every 30 minutes
setInterval(() => {
  AnalyticsCache.cleanup();
}, 30 * 60 * 1000);