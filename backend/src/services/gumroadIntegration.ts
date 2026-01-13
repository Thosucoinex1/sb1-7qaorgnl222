import axios, { AxiosInstance } from 'axios';
import fs from 'fs/promises';
import FormData from 'form-data';
import { createLogger } from '../utils/logger';

const logger = createLogger('gumroadIntegration');

const GUMROAD_API_BASE = 'https://api.gumroad.com/v2';

export interface GumroadListing {
  id: string;
  name: string;
  url: string;
  description: string;
  price: number;
  file_key: string;
  created_at: string;
}

export interface GumroadPublishConfig {
  title: string;
  description: string;
  price: number;
  currency?: string;
  file_path: string;
  tags?: string[];
  variants?: Array<{ name: string; options: string[] }>;
}

let gumroadClient: AxiosInstance | null = null;
let gumroadToken: string | null = null;

export function initializeGumroadIntegration(accessToken: string): AxiosInstance {
  logger.info('Initializing Gumroad integration');

  gumroadToken = accessToken;
  gumroadClient = axios.create({
    baseURL: GUMROAD_API_BASE,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'User-Agent': 'The-Factory/1.0',
    },
  });

  return gumroadClient;
}

export async function publishToGumroad(config: GumroadPublishConfig): Promise<GumroadListing> {
  if (!gumroadClient || !gumroadToken) {
    throw new Error('Gumroad client not initialized. Call initializeGumroadIntegration first.');
  }

  logger.info(`Publishing to Gumroad: ${config.title}`);

  try {
    // Verify file exists
    await fs.access(config.file_path);

    // Create product
    const product = await createGumroadProduct(config);

    // Upload file
    await uploadGumroadFile(product.id, config.file_path);

    logger.info(`Published to Gumroad: ${product.url}`);

    return product;
  } catch (error) {
    logger.error('Failed to publish to Gumroad:', error);
    throw error;
  }
}

async function createGumroadProduct(config: GumroadPublishConfig): Promise<GumroadListing> {
  const formData = new FormData();
  formData.append('name', config.title);
  formData.append('description', config.description);
  formData.append('price', config.price.toString());

  if (config.currency) {
    formData.append('currency', config.currency);
  }

  if (config.tags && config.tags.length > 0) {
    formData.append('tags', config.tags.join(','));
  }

  // Set as "sell" variant type
  formData.append('kind', 'product');

  try {
    const response = await gumroadClient!.post('/products', formData, {
      headers: formData.getHeaders?.(),
    });

    logger.info(`Product created: ${response.data.product.id}`);

    return {
      id: response.data.product.id,
      name: response.data.product.name,
      url: response.data.product.url,
      description: response.data.product.description,
      price: response.data.product.price,
      file_key: response.data.product.file_key,
      created_at: response.data.product.created_at,
    };
  } catch (error) {
    logger.error('Failed to create Gumroad product:', error);
    throw error;
  }
}

async function uploadGumroadFile(productId: string, filePath: string): Promise<void> {
  logger.info(`Uploading file to Gumroad product: ${productId}`);

  const fileContent = await fs.readFile(filePath);
  const fileName = filePath.split('/').pop() || 'template.zip';

  const formData = new FormData();
  formData.append('product_id', productId);
  formData.append('file', fileContent, fileName);

  try {
    const response = await gumroadClient!.post('/product_files', formData, {
      headers: formData.getHeaders?.(),
      timeout: 300000, // 5 minute timeout for large files
    });

    logger.info(`File uploaded successfully for product: ${productId}`);
  } catch (error) {
    logger.error('Failed to upload file to Gumroad:', error);
    throw error;
  }
}

export async function getGumroadProducts(): Promise<GumroadListing[]> {
  if (!gumroadClient) {
    throw new Error('Gumroad client not initialized');
  }

  logger.info('Fetching Gumroad products');

  try {
    const response = await gumroadClient.get('/products');

    const products: GumroadListing[] = response.data.products.map((p: any) => ({
      id: p.id,
      name: p.name,
      url: p.url,
      description: p.description,
      price: p.price,
      file_key: p.file_key,
      created_at: p.created_at,
    }));

    logger.info(`Fetched ${products.length} products from Gumroad`);
    return products;
  } catch (error) {
    logger.error('Failed to fetch Gumroad products:', error);
    throw error;
  }
}

export async function updateGumroadProduct(
  productId: string,
  updates: Partial<GumroadPublishConfig>,
): Promise<GumroadListing> {
  if (!gumroadClient) {
    throw new Error('Gumroad client not initialized');
  }

  logger.info(`Updating Gumroad product: ${productId}`);

  const formData = new FormData();

  if (updates.title) formData.append('name', updates.title);
  if (updates.description) formData.append('description', updates.description);
  if (updates.price) formData.append('price', updates.price.toString());

  try {
    const response = await gumroadClient.put(`/products/${productId}`, formData, {
      headers: formData.getHeaders?.(),
    });

    const product = response.data.product;
    logger.info(`Product updated: ${productId}`);

    return {
      id: product.id,
      name: product.name,
      url: product.url,
      description: product.description,
      price: product.price,
      file_key: product.file_key,
      created_at: product.created_at,
    };
  } catch (error) {
    logger.error('Failed to update Gumroad product:', error);
    throw error;
  }
}

export async function deleteGumroadProduct(productId: string): Promise<void> {
  if (!gumroadClient) {
    throw new Error('Gumroad client not initialized');
  }

  logger.info(`Deleting Gumroad product: ${productId}`);

  try {
    await gumroadClient.delete(`/products/${productId}`);
    logger.info(`Product deleted: ${productId}`);
  } catch (error) {
    logger.error('Failed to delete Gumroad product:', error);
    throw error;
  }
}

export async function getGumroadSalesStats(productId: string): Promise<any> {
  if (!gumroadClient) {
    throw new Error('Gumroad client not initialized');
  }

  logger.info(`Fetching sales stats for product: ${productId}`);

  try {
    const response = await gumroadClient.get(`/products/${productId}/sales`);
    return response.data;
  } catch (error) {
    logger.error('Failed to fetch sales stats:', error);
    throw error;
  }
}
