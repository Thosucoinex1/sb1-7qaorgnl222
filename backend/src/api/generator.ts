import { Router, Request, Response } from 'express';
import path from 'path';
import fs from 'fs/promises';
import { createLogger } from '../utils/logger';
import { supabase } from '../utils/supabase';
import { ValidationError } from '../utils/errors';
import { generateTemplate } from '../services/templateGenerator';
import { packageTemplate, validateZipIntegrity } from '../services/templatePackager';
import { generatePreview } from '../services/previewGenerator';

const router = Router();
const logger = createLogger('generator');

const OUTPUT_DIR = path.join(process.cwd(), 'output', 'templates');

// Generate CMS template
router.post('/generate', async (req: Request, res: Response) => {
  try {
    const { niche, cms_platform, ai_model = 'gpt-4', user_id } = req.body;

    if (!niche || !cms_platform) {
      throw new ValidationError('Missing niche or cms_platform');
    }

    logger.info(`Generating template for niche: ${niche}, platform: ${cms_platform}`);

    // Ensure output directory exists
    await fs.mkdir(OUTPUT_DIR, { recursive: true });

    // Step 1: Generate template files
    const template = await generateTemplate({
      niche,
      cms_platform,
      ai_model: ai_model as 'gpt-4' | 'claude-3-opus',
    });

    logger.info(`Template files generated for ${niche}`);

    // Step 2: Package template
    const packagedTemplate = await packageTemplate(template, OUTPUT_DIR);

    logger.info(`Template packaged: ${packagedTemplate.zip_path}`);

    // Step 3: Generate preview image
    const htmlContent = template.files.get('index.html') ||
      template.files.get('src/App.tsx') ||
      template.files.get('layout/theme.liquid') || '<html><body>Template Preview</body></html>';

    const preview = await generatePreview({
      niche,
      cms_platform,
      html_content: htmlContent,
    }, OUTPUT_DIR);

    logger.info(`Preview generated: ${preview.main_image_path}`);

    // Step 4: Save to database
    const { data: templateData, error: dbError } = await supabase
      .from('generated_templates')
      .insert({
        user_id: user_id || 'system',
        niche,
        cms_platform,
        title: template.metadata.title,
        description: template.metadata.description,
        zip_file_path: packagedTemplate.zip_path,
        zip_file_size: packagedTemplate.zip_size,
        preview_image_path: preview.main_image_path,
        preview_images: [preview.main_image_path, preview.thumbnail_path, ...(preview.mockup_path ? [preview.mockup_path] : [])],
        generation_prompt: '',
        ai_model,
        status: 'generated',
      })
      .select()
      .single();

    if (dbError) throw dbError;

    res.json({
      ...templateData,
      preview_generated: {
        main: preview.main_image_path,
        thumbnail: preview.thumbnail_path,
        mockup: preview.mockup_path,
      },
    });
  } catch (error) {
    logger.error(error);
    res.status(400).json({ error: 'Template generation failed', details: String(error) });
  }
});

// Get generated templates
router.get('/templates', async (req: Request, res: Response) => {
  try {
    const { status, cms_platform, niche } = req.query;

    let query = supabase.from('generated_templates').select('*');

    if (status) query = query.eq('status', status);
    if (cms_platform) query = query.eq('cms_platform', cms_platform);
    if (niche) query = query.eq('niche', niche);

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;

    res.json(data);
  } catch (error) {
    logger.error(error);
    res.status(500).json({ error: 'Failed to retrieve templates' });
  }
});

// Validate template package
router.post('/validate', async (req: Request, res: Response) => {
  try {
    const { zip_path } = req.body;

    if (!zip_path) {
      throw new ValidationError('Missing zip_path');
    }

    const isValid = await validateZipIntegrity(zip_path);

    res.json({
      zip_path,
      is_valid: isValid,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logger.error(error);
    res.status(400).json({ error: 'Validation failed' });
  }
});

// Download template
router.get('/download/:template_id', async (req: Request, res: Response) => {
  try {
    const { template_id } = req.params;

    const { data: template, error } = await supabase
      .from('generated_templates')
      .select('*')
      .eq('id', template_id)
      .single();

    if (error || !template) {
      throw new ValidationError('Template not found');
    }

    const fileBuffer = await fs.readFile(template.zip_file_path);

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="template_${template.niche}.zip"`);
    res.send(fileBuffer);
  } catch (error) {
    logger.error(error);
    res.status(500).json({ error: 'Download failed' });
  }
});

export default router;
