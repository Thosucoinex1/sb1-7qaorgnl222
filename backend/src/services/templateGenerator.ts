import fs from 'fs/promises';
import path from 'path';
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { createLogger } from '../utils/logger';

const logger = createLogger('templateGenerator');

export interface TemplateGenerationConfig {
  niche: string;
  cms_platform: 'wordpress' | 'html-tailwind' | 'shopify' | 'framer';
  ai_model: 'gpt-4' | 'claude-3-opus';
  style_preferences?: {
    color_scheme?: string;
    layout_type?: string;
    animations?: boolean;
  };
}

export interface GeneratedTemplate {
  files: Map<string, string>;
  metadata: {
    niche: string;
    cms_platform: string;
    title: string;
    description: string;
    generated_at: string;
    ai_model: string;
  };
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function generateTemplate(
  config: TemplateGenerationConfig,
): Promise<GeneratedTemplate> {
  logger.info(`Generating template for niche: ${config.niche}, platform: ${config.cms_platform}`);

  const templateStructure = getTemplateStructure(config.cms_platform);
  const generatedFiles = new Map<string, string>();

  for (const fileSpec of templateStructure) {
    try {
      logger.info(`Generating ${fileSpec.path}`);
      const content = await generateFileContent(fileSpec, config);
      generatedFiles.set(fileSpec.path, content);
    } catch (error) {
      logger.error(`Failed to generate ${fileSpec.path}:`, error);
      throw error;
    }
  }

  const metadata = {
    niche: config.niche,
    cms_platform: config.cms_platform,
    title: generateTitle(config.niche, config.cms_platform),
    description: generateDescription(config.niche, config.cms_platform),
    generated_at: new Date().toISOString(),
    ai_model: config.ai_model,
  };

  return {
    files: generatedFiles,
    metadata,
  };
}

interface FileSpec {
  path: string;
  type: 'code' | 'config' | 'asset';
  template: string;
}

function getTemplateStructure(platform: string): FileSpec[] {
  switch (platform) {
    case 'wordpress':
      return [
        { path: 'style.css', type: 'code', template: 'wordpress_style' },
        { path: 'functions.php', type: 'code', template: 'wordpress_functions' },
        { path: 'index.php', type: 'code', template: 'wordpress_index' },
        { path: 'header.php', type: 'code', template: 'wordpress_header' },
        { path: 'footer.php', type: 'code', template: 'wordpress_footer' },
        { path: 'single.php', type: 'code', template: 'wordpress_single' },
        { path: 'page.php', type: 'code', template: 'wordpress_page' },
        { path: 'template-parts/header-nav.php', type: 'code', template: 'wordpress_nav' },
        { path: 'template-parts/footer-content.php', type: 'code', template: 'wordpress_footer_content' },
        { path: 'screenshot.png', type: 'asset', template: 'wordpress_screenshot' },
      ];
    case 'html-tailwind':
      return [
        { path: 'index.html', type: 'code', template: 'html_index' },
        { path: 'assets/css/style.css', type: 'code', template: 'html_tailwind_css' },
        { path: 'assets/js/main.js', type: 'code', template: 'html_main_js' },
        { path: 'assets/js/form-handler.js', type: 'code', template: 'html_form_js' },
        { path: 'pages/about.html', type: 'code', template: 'html_about' },
        { path: 'pages/contact.html', type: 'code', template: 'html_contact' },
        { path: 'pages/services.html', type: 'code', template: 'html_services' },
      ];
    case 'shopify':
      return [
        { path: 'config/settings_schema.json', type: 'config', template: 'shopify_settings' },
        { path: 'layout/theme.liquid', type: 'code', template: 'shopify_layout' },
        { path: 'sections/header.liquid', type: 'code', template: 'shopify_header' },
        { path: 'sections/hero.liquid', type: 'code', template: 'shopify_hero' },
        { path: 'sections/product-grid.liquid', type: 'code', template: 'shopify_product_grid' },
        { path: 'sections/footer.liquid', type: 'code', template: 'shopify_footer' },
        { path: 'snippets/product-card.liquid', type: 'code', template: 'shopify_product_card' },
        { path: 'assets/style.css', type: 'code', template: 'shopify_style' },
        { path: 'assets/main.js', type: 'code', template: 'shopify_main_js' },
      ];
    case 'framer':
      return [
        { path: 'src/App.tsx', type: 'code', template: 'framer_app' },
        { path: 'src/components/Header.tsx', type: 'code', template: 'framer_header' },
        { path: 'src/components/Hero.tsx', type: 'code', template: 'framer_hero' },
        { path: 'src/components/Services.tsx', type: 'code', template: 'framer_services' },
        { path: 'src/components/Contact.tsx', type: 'code', template: 'framer_contact' },
        { path: 'src/components/Footer.tsx', type: 'code', template: 'framer_footer' },
        { path: 'package.json', type: 'config', template: 'framer_package' },
      ];
    default:
      throw new Error(`Unknown platform: ${platform}`);
  }
}

async function generateFileContent(fileSpec: FileSpec, config: TemplateGenerationConfig): Promise<string> {
  const prompt = buildPrompt(fileSpec, config);

  if (config.ai_model === 'gpt-4') {
    return generateWithOpenAI(prompt);
  } else {
    return generateWithClaude(prompt);
  }
}

function buildPrompt(fileSpec: FileSpec, config: TemplateGenerationConfig): string {
  const basePrompt = `You are an expert web developer creating a professional ${config.cms_platform} template for the "${config.niche}" niche.

File: ${fileSpec.path}
Type: ${fileSpec.type}

Generate production-ready code that:
1. Is fully functional and complete (no placeholders)
2. Follows best practices for the platform
3. Includes proper error handling
4. Is responsive and mobile-friendly
5. Uses semantic HTML and proper accessibility
6. Includes relevant content for the "${config.niche}" niche

Requirements:
- For CSS: Use modern styling, Tailwind if available, responsive design
- For JavaScript: Use ES6+, proper error handling, no external dependencies where possible
- For templates: Use proper template syntax, semantic structure
- For HTML: Include proper metadata, structured data where appropriate

DO NOT include placeholder text like "Lorem ipsum". Use realistic content relevant to "${config.niche}".
DO NOT include explanations or comments unless critical for understanding.
Output ONLY the code, nothing else.`;

  return basePrompt;
}

async function generateWithOpenAI(prompt: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 4000,
    });

    return response.choices[0].message.content || '';
  } catch (error) {
    logger.error('OpenAI generation failed:', error);
    throw error;
  }
}

async function generateWithClaude(prompt: string): Promise<string> {
  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-opus-20240229',
      max_tokens: 4000,
      messages: [{ role: 'user', content: prompt }],
    });

    const content = response.content[0];
    if (content.type === 'text') {
      return content.text;
    }
    return '';
  } catch (error) {
    logger.error('Claude generation failed:', error);
    throw error;
  }
}

function generateTitle(niche: string, platform: string): string {
  const titles: Record<string, string> = {
    wordpress: `Professional ${niche} WordPress Theme`,
    'html-tailwind': `Modern ${niche} HTML Template with Tailwind CSS`,
    shopify: `Premium ${niche} Shopify Theme`,
    framer: `Interactive ${niche} Framer Component Library`,
  };

  return titles[platform] || `${niche} ${platform} Template`;
}

function generateDescription(niche: string, platform: string): string {
  return `A comprehensive, production-ready ${platform} template designed specifically for the ${niche} industry. Includes responsive design, modern styling, contact forms, and SEO optimization. Perfect for professionals and businesses in the ${niche} sector.`;
}
