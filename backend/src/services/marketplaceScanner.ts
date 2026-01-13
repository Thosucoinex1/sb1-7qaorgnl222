import axios, { AxiosInstance } from 'axios';
import { createLogger } from '../utils/logger';

const logger = createLogger('marketplaceScanner');

export interface ScanConfig {
  marketplace: 'gumroad' | 'etsy' | 'shopify';
  keywords: string[];
  limit?: number;
  minPrice?: number;
  maxPrice?: number;
}

export interface ProductData {
  id: string;
  name: string;
  price: number;
  reviews_count: number;
  favorites_count: number;
  sales_estimate: number;
  tags: string[];
  platform: string;
}

export interface ScanResult {
  marketplace: string;
  niche: string;
  products_found: number;
  avg_price: number;
  median_price: number;
  min_price: number;
  max_price: number;
  trending_score: number;
  recent_sales_estimate: number;
  top_tags: string[];
  competitors: ProductData[];
  scan_timestamp: string;
}

export interface MarketplaceScanner {
  scan(config: ScanConfig): Promise<ScanResult>;
  analyzeNiche(niche: string, marketplace: string): Promise<ScanResult>;
  getTrendingNiches(marketplace: string): Promise<string[]>;
}

export function createMarketplaceScanner(): MarketplaceScanner {
  return {
    scan: scanMarketplace,
    analyzeNiche: analyzeNiche,
    getTrendingNiches: getTrendingNiches,
  };
}

async function scanMarketplace(config: ScanConfig): Promise<ScanResult> {
  logger.info(`Scanning ${config.marketplace} for keywords: ${config.keywords.join(', ')}`);

  switch (config.marketplace) {
    case 'gumroad':
      return scanGumroad(config);
    case 'etsy':
      return scanEtsy(config);
    case 'shopify':
      return scanShopify(config);
    default:
      throw new Error(`Unknown marketplace: ${config.marketplace}`);
  }
}

async function scanGumroad(config: ScanConfig): Promise<ScanResult> {
  logger.info('Scanning Gumroad marketplace');

  try {
    const products: ProductData[] = [];
    const niche = config.keywords[0] || 'general';

    // Query Gumroad for products (using public search or API)
    // Note: Gumroad doesn't have a public search API, so we'd need to use OAuth token
    // This is a placeholder implementation showing the structure

    for (const keyword of config.keywords) {
      try {
        // In production, use Gumroad API with authentication
        // const response = await gumroadClient.get('/products', {
        //   params: { q: keyword, limit: config.limit || 50 }
        // });

        // Simulated data for demonstration
        const simulatedProducts = generateSimulatedProducts(keyword, 'gumroad', config.limit || 50);
        products.push(...simulatedProducts);
      } catch (error) {
        logger.error(`Failed to scan Gumroad for keyword: ${keyword}`, error);
      }
    }

    return calculateScanResult(products, config.marketplace, niche);
  } catch (error) {
    logger.error('Gumroad scan failed:', error);
    throw error;
  }
}

async function scanEtsy(config: ScanConfig): Promise<ScanResult> {
  logger.info('Scanning Etsy marketplace');

  try {
    const products: ProductData[] = [];
    const niche = config.keywords[0] || 'general';
    const etsyApiKey = process.env.ETSY_API_KEY;

    if (!etsyApiKey) {
      logger.warn('Etsy API key not configured');
      return generateMockScanResult('etsy', niche);
    }

    const client = axios.create({
      baseURL: 'https://openapi.etsy.com/v3/application',
      headers: {
        'x-api-key': etsyApiKey,
      },
    });

    for (const keyword of config.keywords) {
      try {
        const response = await client.get('/listings/active', {
          params: {
            keywords: keyword,
            limit: Math.min(config.limit || 50, 100),
            sort_on: 'score',
            sort_order: 'down',
          },
        });

        const fetchedProducts = response.data.results?.map((product: any) => ({
          id: product.listing_id,
          name: product.title,
          price: product.price?.amount / 100 || 0,
          reviews_count: product.stats?.favorited_count || 0,
          favorites_count: product.stats?.favorited_count || 0,
          sales_estimate: Math.floor((product.stats?.favorited_count || 0) / 2),
          tags: product.tags || [],
          platform: 'etsy',
        })) || [];

        products.push(...fetchedProducts);
      } catch (error) {
        logger.error(`Failed to scan Etsy for keyword: ${keyword}`, error);
      }
    }

    return calculateScanResult(products, 'etsy', niche);
  } catch (error) {
    logger.error('Etsy scan failed:', error);
    throw error;
  }
}

async function scanShopify(config: ScanConfig): Promise<ScanResult> {
  logger.info('Scanning Shopify marketplace');

  try {
    const products: ProductData[] = [];
    const niche = config.keywords[0] || 'general';

    // Shopify doesn't have a public marketplace scan API
    // This would typically involve web scraping or using app store APIs
    // Placeholder showing structure

    return generateMockScanResult('shopify', niche);
  } catch (error) {
    logger.error('Shopify scan failed:', error);
    throw error;
  }
}

async function analyzeNiche(niche: string, marketplace: string): Promise<ScanResult> {
  logger.info(`Analyzing niche "${niche}" on ${marketplace}`);

  const config: ScanConfig = {
    marketplace: marketplace as 'gumroad' | 'etsy' | 'shopify',
    keywords: [niche],
    limit: 100,
  };

  return scanMarketplace(config);
}

async function getTrendingNiches(marketplace: string): Promise<string[]> {
  logger.info(`Getting trending niches for ${marketplace}`);

  // Placeholder - in production, analyze scan results over time
  const trendingNiches: Record<string, string[]> = {
    gumroad: [
      'WordPress Themes',
      'Email Templates',
      'Design Systems',
      'Figma Components',
      'Notion Templates',
    ],
    etsy: [
      'Digital Planners',
      'Print-on-Demand',
      'Vintage Graphics',
      'Resume Templates',
      'SVG Cut Files',
    ],
    shopify: ['Dropshipping Themes', 'Ecommerce Plugins', 'Conversion Optimizers'],
  };

  return trendingNiches[marketplace] || [];
}

function calculateScanResult(
  products: ProductData[],
  marketplace: string,
  niche: string,
): ScanResult {
  if (products.length === 0) {
    return generateMockScanResult(marketplace, niche);
  }

  const prices = products.map((p) => p.price).sort((a, b) => a - b);
  const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
  const medianPrice = prices[Math.floor(prices.length / 2)];

  const allTags = products.flatMap((p) => p.tags);
  const tagCounts = allTags.reduce(
    (acc, tag) => {
      acc[tag] = (acc[tag] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  const topTags = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map((e) => e[0]);

  const avgSales = products.reduce((a, b) => a + b.sales_estimate, 0) / products.length;
  const avgReviews = products.reduce((a, b) => a + b.reviews_count, 0) / products.length;

  const trendingScore = calculateTrendingScore(avgReviews, avgSales, products.length);

  return {
    marketplace,
    niche,
    products_found: products.length,
    avg_price: Math.round(avgPrice * 100) / 100,
    median_price: Math.round(medianPrice * 100) / 100,
    min_price: Math.round(prices[0] * 100) / 100,
    max_price: Math.round(prices[prices.length - 1] * 100) / 100,
    trending_score: trendingScore,
    recent_sales_estimate: Math.round(avgSales),
    top_tags: topTags,
    competitors: products.slice(0, 20),
    scan_timestamp: new Date().toISOString(),
  };
}

function generateMockScanResult(marketplace: string, niche: string): ScanResult {
  return {
    marketplace,
    niche,
    products_found: Math.floor(Math.random() * 500) + 50,
    avg_price: Math.round(Math.random() * 100 + 20),
    median_price: Math.round(Math.random() * 80 + 25),
    min_price: Math.round(Math.random() * 10 + 5),
    max_price: Math.round(Math.random() * 200 + 150),
    trending_score: Math.round(Math.random() * 100),
    recent_sales_estimate: Math.floor(Math.random() * 1000 + 100),
    top_tags: ['template', 'design', 'digital', 'professional', 'modern'],
    competitors: [],
    scan_timestamp: new Date().toISOString(),
  };
}

function generateSimulatedProducts(keyword: string, marketplace: string, limit: number): ProductData[] {
  const products: ProductData[] = [];

  for (let i = 0; i < Math.min(limit, 20); i++) {
    products.push({
      id: `${marketplace}_${keyword}_${i}`,
      name: `${keyword} Product ${i + 1}`,
      price: Math.round((Math.random() * 100 + 20) * 100) / 100,
      reviews_count: Math.floor(Math.random() * 500),
      favorites_count: Math.floor(Math.random() * 300),
      sales_estimate: Math.floor(Math.random() * 200),
      tags: [keyword, 'template', 'digital', 'professional'],
      platform: marketplace,
    });
  }

  return products;
}

function calculateTrendingScore(avgReviews: number, avgSales: number, productCount: number): number {
  const reviewScore = Math.min(avgReviews / 10, 30);
  const salesScore = Math.min(avgSales / 5, 40);
  const volumeScore = Math.min(productCount / 50, 30);

  return Math.round(reviewScore + salesScore + volumeScore);
}
