import cron from 'node-cron';
import { createLogger } from '../utils/logger';
import { supabase } from '../utils/supabase';
import { CRON_EXPRESSIONS } from '../../shared/constants';

const logger = createLogger('automationOrchestrator');

export interface AutomationOrchestrator {
  start(): void;
  stop(): void;
  runAutomation(userId: string): Promise<void>;
  getStatus(): { running: boolean; nextRun?: Date };
}

interface ScheduledJob {
  cron: cron.ScheduledTask | null;
  userId: string;
}

const activeJobs = new Map<string, ScheduledJob>();

export function createAutomationOrchestrator(): AutomationOrchestrator {
  return {
    start: startOrchestrator,
    stop: stopOrchestrator,
    runAutomation: runAutomation,
    getStatus: getStatus,
  };
}

function startOrchestrator(): void {
  logger.info('Starting automation orchestrator');

  // TODO: Load all user automation settings and schedule jobs
}

function stopOrchestrator(): void {
  logger.info('Stopping automation orchestrator');

  for (const [userId, job] of activeJobs) {
    if (job.cron) {
      job.cron.stop();
    }
    activeJobs.delete(userId);
  }
}

async function runAutomation(userId: string): Promise<void> {
  logger.info(`Running automation for user: ${userId}`);

  const runId = generateRunId();
  const startTime = new Date();

  try {
    // Create automation run record
    const { data: runRecord, error: runError } = await supabase
      .from('automation_runs')
      .insert({
        id: runId,
        user_id: userId,
        start_time: startTime.toISOString(),
        status: 'running',
        log_data: { steps: [], start_time: startTime.toISOString() },
      })
      .select()
      .single();

    if (runError) throw runError;

    logger.info(`Created automation run: ${runId}`);

    // Step 1: Scan marketplace
    logger.info('Step 1: Scanning marketplace');
    const scanResults = await performMarketplaceScan(userId, runId);

    // Step 2: Analyze trends and select niche
    logger.info('Step 2: Analyzing trends');
    const selectedNiche = selectNicheFromScan(scanResults);

    // Step 3: Generate templates
    logger.info('Step 3: Generating templates');
    const templates = await generateTemplates(userId, selectedNiche, runId);

    // Step 4: Package templates
    logger.info('Step 4: Packaging templates');
    const packages = await packageTemplates(userId, templates, runId);

    // Step 5: Publish to marketplaces
    logger.info('Step 5: Publishing listings');
    const listings = await publishListings(userId, packages, runId);

    // Complete automation run
    const endTime = new Date();
    const { error: updateError } = await supabase
      .from('automation_runs')
      .update({
        status: 'completed',
        end_time: endTime.toISOString(),
        templates_generated: templates.length,
        listings_created: listings.length,
        log_data: {
          steps: [
            { name: 'scan', status: 'completed', items: scanResults.length },
            { name: 'analyze', status: 'completed', items: 1 },
            { name: 'generate', status: 'completed', items: templates.length },
            { name: 'package', status: 'completed', items: packages.length },
            { name: 'publish', status: 'completed', items: listings.length },
          ],
          duration_ms: endTime.getTime() - startTime.getTime(),
        },
      })
      .eq('id', runId);

    if (updateError) throw updateError;

    logger.info(`Automation run completed: ${runId}`);
  } catch (error) {
    logger.error(`Automation run failed: ${error}`);

    // Update run with error status
    await supabase
      .from('automation_runs')
      .update({
        status: 'failed',
        end_time: new Date().toISOString(),
        errors: [String(error)],
      })
      .eq('id', runId)
      .catch((e) => logger.error('Failed to update run status:', e));

    throw error;
  }
}

async function performMarketplaceScan(userId: string, runId: string): Promise<any[]> {
  // TODO: Implement actual marketplace scanning
  // For now, return simulated results
  return [
    { niche: 'WordPress Themes', marketplace: 'gumroad', trending_score: 85 },
    { niche: 'Notion Templates', marketplace: 'gumroad', trending_score: 78 },
    { niche: 'Figma Components', marketplace: 'gumroad', trending_score: 72 },
  ];
}

function selectNicheFromScan(scanResults: any[]): string {
  // Select the highest trending niche
  return scanResults.reduce((best, current) =>
    (current.trending_score > best.trending_score) ? current : best,
  ).niche;
}

async function generateTemplates(userId: string, niche: string, runId: string): Promise<any[]> {
  // TODO: Implement template generation
  // For now, return simulated results
  return [
    { id: `template_1_${runId}`, niche, platform: 'wordpress' },
    { id: `template_2_${runId}`, niche, platform: 'html-tailwind' },
  ];
}

async function packageTemplates(userId: string, templates: any[], runId: string): Promise<any[]> {
  // TODO: Implement packaging
  return templates.map((t) => ({
    ...t,
    zip_path: `/output/template_${t.id}.zip`,
  }));
}

async function publishListings(userId: string, packages: any[], runId: string): Promise<any[]> {
  // TODO: Implement marketplace publishing
  return packages.map((p) => ({
    ...p,
    marketplace: 'gumroad',
    listing_id: `listing_${Math.random().toString(36).substr(2, 9)}`,
  }));
}

export async function scheduleAutomationForUser(
  userId: string,
  frequency: string,
): Promise<void> {
  logger.info(`Scheduling automation for user ${userId} with frequency: ${frequency}`);

  // Remove existing job if any
  const existingJob = activeJobs.get(userId);
  if (existingJob && existingJob.cron) {
    existingJob.cron.stop();
  }

  if (frequency === 'manual') {
    activeJobs.delete(userId);
    logger.info(`Removed automation schedule for user ${userId}`);
    return;
  }

  const cronExpression = CRON_EXPRESSIONS[frequency as keyof typeof CRON_EXPRESSIONS];

  if (!cronExpression) {
    throw new Error(`Invalid frequency: ${frequency}`);
  }

  // Schedule new job
  const task = cron.schedule(cronExpression, async () => {
    logger.info(`Executing scheduled automation for user: ${userId}`);
    try {
      await runAutomation(userId);
    } catch (error) {
      logger.error(`Scheduled automation failed for user ${userId}:`, error);
    }
  });

  activeJobs.set(userId, { cron: task, userId });
  logger.info(`Scheduled automation for user ${userId}: ${cronExpression}`);
}

export async function updateAutomationSchedule(
  userId: string,
  frequency: string,
): Promise<void> {
  await scheduleAutomationForUser(userId, frequency);

  // Update in database
  const { error } = await supabase
    .from('automation_settings')
    .update({ frequency, updated_at: new Date().toISOString() })
    .eq('user_id', userId);

  if (error) {
    logger.error('Failed to update automation settings:', error);
    throw error;
  }
}

function getStatus(): { running: boolean; nextRun?: Date } {
  const running = activeJobs.size > 0;
  return {
    running,
  };
}

function generateRunId(): string {
  return `run_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}
