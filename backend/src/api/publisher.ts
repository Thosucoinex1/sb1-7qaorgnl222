import { Router, Request, Response } from 'express';
import { createLogger } from '../utils/logger';
import { supabase } from '../utils/supabase';
import { ValidationError } from '../utils/errors';
import { publishToGumroad } from '../services/gumroadIntegration';

const router = Router();
const logger = createLogger('publisher');

// Publish listing to marketplace
router.post('/publish', async (req: Request, res: Response) => {
  try {
    const { template_id, marketplace, title, description, price, currency, user_id } = req.body;

    if (!template_id || !marketplace || !title || !price) {
      throw new ValidationError('Missing required fields');
    }

    logger.info(`Publishing to ${marketplace}: ${title}`);

    // Get template details
    const { data: template, error: templateError } = await supabase
      .from('generated_templates')
      .select('*')
      .eq('id', template_id)
      .single();

    if (templateError || !template) {
      throw new ValidationError('Template not found');
    }

    let listing_id = '';
    let listing_url = '';

    // Publish to selected marketplace
    switch (marketplace) {
      case 'gumroad':
        try {
          const result = await publishToGumroad({
            title,
            description: description || template.description,
            price,
            currency: currency || 'USD',
            file_path: template.zip_file_path,
            tags: ['template', 'cms', template.cms_platform],
          });

          listing_id = result.id;
          listing_url = result.url;
        } catch (error) {
          logger.error('Gumroad publishing failed:', error);
          throw error;
        }
        break;

      case 'etsy':
        // TODO: Implement Etsy publishing
        listing_id = `etsy_${Math.random().toString(36).substr(2, 9)}`;
        listing_url = `https://www.etsy.com/listing/${listing_id}`;
        break;

      case 'shopify':
        // TODO: Implement Shopify publishing
        listing_id = `shopify_${Math.random().toString(36).substr(2, 9)}`;
        listing_url = `https://example.myshopify.com/products/${listing_id}`;
        break;

      case 'lemonsqueezy':
        // TODO: Implement LemonSqueezy publishing
        listing_id = `lemon_${Math.random().toString(36).substr(2, 9)}`;
        listing_url = `https://lemonsqueezy.com/product/${listing_id}`;
        break;

      default:
        throw new ValidationError(`Unknown marketplace: ${marketplace}`);
    }

    // Save listing to database
    const { data: listingData, error: dbError } = await supabase
      .from('marketplace_listings')
      .insert({
        user_id: user_id || 'system',
        template_id,
        marketplace,
        marketplace_product_id: listing_id,
        marketplace_url: listing_url,
        title,
        price,
        currency: currency || 'USD',
        status: 'published',
      })
      .select()
      .single();

    if (dbError) throw dbError;

    // Update template status
    await supabase
      .from('generated_templates')
      .update({ status: 'published' })
      .eq('id', template_id);

    res.json({
      ...listingData,
      listing_id,
      marketplace_url: listing_url,
    });
  } catch (error) {
    logger.error(error);
    res.status(400).json({ error: 'Publishing failed', details: String(error) });
  }
});

// Get listings
router.get('/listings', async (req: Request, res: Response) => {
  try {
    const { marketplace, status, template_id } = req.query;

    let query = supabase.from('marketplace_listings').select('*');

    if (marketplace) query = query.eq('marketplace', marketplace);
    if (status) query = query.eq('status', status);
    if (template_id) query = query.eq('template_id', template_id);

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;

    res.json(data);
  } catch (error) {
    logger.error(error);
    res.status(500).json({ error: 'Failed to retrieve listings' });
  }
});

// Get listing by ID
router.get('/listings/:listing_id', async (req: Request, res: Response) => {
  try {
    const { listing_id } = req.params;

    const { data, error } = await supabase
      .from('marketplace_listings')
      .select('*')
      .eq('id', listing_id)
      .single();

    if (error || !data) {
      throw new ValidationError('Listing not found');
    }

    res.json(data);
  } catch (error) {
    logger.error(error);
    res.status(404).json({ error: 'Listing not found' });
  }
});

// Unpublish listing
router.post('/unpublish/:listing_id', async (req: Request, res: Response) => {
  try {
    const { listing_id } = req.params;

    const { data, error } = await supabase
      .from('marketplace_listings')
      .update({ status: 'delisted' })
      .eq('id', listing_id)
      .select()
      .single();

    if (error) throw error;

    logger.info(`Listing delisted: ${listing_id}`);
    res.json(data);
  } catch (error) {
    logger.error(error);
    res.status(400).json({ error: 'Failed to unpublish listing' });
  }
});

export default router;
