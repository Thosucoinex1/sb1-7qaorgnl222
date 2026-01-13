import { Router, Request, Response } from 'express';
import { createLogger } from '../utils/logger';
import { supabase } from '../utils/supabase';

const router = Router();
const logger = createLogger('marketplace');

// Get marketplace connections
router.get('/connections', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase
      .from('marketplace_connections')
      .select('id, marketplace, status, created_at, updated_at');

    if (error) throw error;

    res.json(data);
  } catch (error) {
    logger.error(error);
    res.status(500).json({ error: 'Failed to retrieve connections' });
  }
});

// Get single marketplace connection
router.get('/connections/:marketplace', async (req: Request, res: Response) => {
  try {
    const { marketplace } = req.params;

    const { data, error } = await supabase
      .from('marketplace_connections')
      .select('*')
      .eq('marketplace', marketplace)
      .single();

    if (error && error.code !== 'PGRST116') throw error;

    res.json(data || null);
  } catch (error) {
    logger.error(error);
    res.status(500).json({ error: 'Failed to retrieve connection' });
  }
});

// Update marketplace connection status
router.post('/connections/:marketplace/status', async (req: Request, res: Response) => {
  try {
    const { marketplace } = req.params;
    const { status, error_message } = req.body;

    const { data, error } = await supabase
      .from('marketplace_connections')
      .update({
        status,
        error_message: error_message || null,
        updated_at: new Date().toISOString(),
      })
      .eq('marketplace', marketplace)
      .select();

    if (error) throw error;

    res.json(data);
  } catch (error) {
    logger.error(error);
    res.status(400).json({ error: 'Failed to update connection status' });
  }
});

export default router;
