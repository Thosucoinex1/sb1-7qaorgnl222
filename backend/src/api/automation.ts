import { Router, Request, Response } from 'express';
import { createLogger } from '../utils/logger';
import { supabase } from '../utils/supabase';
import { ValidationError } from '../utils/errors';

const router = Router();
const logger = createLogger('automation');

// Get automation settings
router.get('/settings', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase
      .from('automation_settings')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(1);

    if (error) throw error;

    res.json(data?.[0] || null);
  } catch (error) {
    logger.error(error);
    res.status(500).json({ error: 'Failed to retrieve settings' });
  }
});

// Update automation settings
router.post('/settings', async (req: Request, res: Response) => {
  try {
    const { frequency, pricing_strategy, max_runs_per_day, enabled } = req.body;

    if (frequency === undefined) {
      throw new ValidationError('Missing frequency');
    }

    const { data, error } = await supabase
      .from('automation_settings')
      .upsert({
        frequency,
        pricing_strategy: pricing_strategy || 'fixed_discount',
        max_runs_per_day: max_runs_per_day || 5,
        enabled: enabled !== undefined ? enabled : false,
        updated_at: new Date().toISOString(),
      })
      .select();

    if (error) throw error;

    res.json(data);
  } catch (error) {
    logger.error(error);
    res.status(400).json({ error: 'Failed to update settings' });
  }
});

// Trigger automation run
router.post('/run', async (req: Request, res: Response) => {
  try {
    logger.info('Manual automation run triggered');

    // TODO: Implement actual automation workflow
    const runResult = {
      status: 'started',
      run_id: Math.random().toString(36).substring(7),
      started_at: new Date().toISOString(),
    };

    res.json(runResult);
  } catch (error) {
    logger.error(error);
    res.status(500).json({ error: 'Failed to start automation run' });
  }
});

// Get automation runs
router.get('/runs', async (req: Request, res: Response) => {
  try {
    const { limit = 10, status } = req.query;

    let query = supabase.from('automation_runs').select('*');

    if (status) query = query.eq('status', status);

    const { data, error } = await query
      .order('created_at', { ascending: false })
      .limit(parseInt(limit as string));

    if (error) throw error;

    res.json(data);
  } catch (error) {
    logger.error(error);
    res.status(500).json({ error: 'Failed to retrieve runs' });
  }
});

export default router;
