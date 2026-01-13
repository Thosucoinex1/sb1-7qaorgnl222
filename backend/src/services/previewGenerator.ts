import puppeteer from 'puppeteer';
import sharp from 'sharp';
import fs from 'fs/promises';
import path from 'path';
import { createLogger } from '../utils/logger';

const logger = createLogger('previewGenerator');

export interface PreviewGenerationConfig {
  niche: string;
  cms_platform: string;
  html_content: string;
  width?: number;
  height?: number;
  format?: 'jpg' | 'png' | 'webp';
}

export interface GeneratedPreview {
  main_image_path: string;
  thumbnail_path: string;
  mockup_path?: string;
  width: number;
  height: number;
  file_size: number;
}

const DEFAULT_WIDTH = 1200;
const DEFAULT_HEIGHT = 800;

export async function generatePreview(
  config: PreviewGenerationConfig,
  outputDir: string,
): Promise<GeneratedPreview> {
  logger.info(`Generating preview for ${config.niche} (${config.cms_platform})`);

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    const width = config.width || DEFAULT_WIDTH;
    const height = config.height || DEFAULT_HEIGHT;

    // Set viewport
    await page.setViewport({ width, height });

    // Load HTML content
    await page.setContent(config.html_content, { waitUntil: 'networkidle2' });

    // Wait for any dynamic content
    await page.waitForTimeout(1000);

    // Take screenshot
    const screenshotPath = path.join(outputDir, `preview_${Date.now()}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: false });

    logger.info(`Screenshot taken: ${screenshotPath}`);

    // Generate responsive mockup
    const mockupPath = await generateMockup(screenshotPath, config.cms_platform, outputDir);

    // Generate thumbnail
    const thumbnailPath = await generateThumbnail(screenshotPath, outputDir);

    // Convert to final format
    const format = config.format || 'jpg';
    const finalImagePath = await convertImage(screenshotPath, format, outputDir);

    // Get file size
    const stats = await fs.stat(finalImagePath);

    logger.info(`Preview generation complete: ${finalImagePath}`);

    return {
      main_image_path: finalImagePath,
      thumbnail_path: thumbnailPath,
      mockup_path: mockupPath,
      width,
      height,
      file_size: stats.size,
    };
  } finally {
    await browser.close();
  }
}

async function generateMockup(
  imagePath: string,
  platform: string,
  outputDir: string,
): Promise<string> {
  logger.info(`Generating mockup for platform: ${platform}`);

  const mockupType = getMockupType(platform);
  const mockupPath = path.join(outputDir, `mockup_${Date.now()}.png`);

  // Load the screenshot
  let image = sharp(imagePath);

  // Add device frame based on platform
  switch (mockupType) {
    case 'laptop':
      image = await addLaptopFrame(image, imagePath);
      break;
    case 'mobile':
      image = await addMobileFrame(image, imagePath);
      break;
    case 'tablet':
      image = await addTabletFrame(image, imagePath);
      break;
  }

  await image.toFile(mockupPath);
  logger.info(`Mockup generated: ${mockupPath}`);

  return mockupPath;
}

async function addLaptopFrame(image: sharp.Sharp, imagePath: string): Promise<sharp.Sharp> {
  // Create a laptop mockup background and overlay the screenshot
  const metadata = await sharp(imagePath).metadata();
  const width = metadata.width || DEFAULT_WIDTH;
  const height = metadata.height || DEFAULT_HEIGHT;

  // Simple laptop frame: add border and shadow
  return image.extend({
    top: 40,
    bottom: 60,
    left: 30,
    right: 30,
    background: { r: 30, g: 30, b: 30, alpha: 1 },
  });
}

async function addMobileFrame(image: sharp.Sharp, imagePath: string): Promise<sharp.Sharp> {
  // Simple mobile frame with bezels
  const metadata = await sharp(imagePath).metadata();

  return image.extend({
    top: 80,
    bottom: 100,
    left: 20,
    right: 20,
    background: { r: 0, g: 0, b: 0, alpha: 1 },
  });
}

async function addTabletFrame(image: sharp.Sharp, imagePath: string): Promise<sharp.Sharp> {
  // Simple tablet frame
  return image.extend({
    top: 50,
    bottom: 70,
    left: 25,
    right: 25,
    background: { r: 40, g: 40, b: 40, alpha: 1 },
  });
}

async function generateThumbnail(imagePath: string, outputDir: string): Promise<string> {
  logger.info('Generating thumbnail');

  const thumbnailPath = path.join(outputDir, `thumbnail_${Date.now()}.jpg`);

  await sharp(imagePath)
    .resize(400, 300, {
      fit: 'cover',
      position: 'center',
    })
    .jpeg({ quality: 80 })
    .toFile(thumbnailPath);

  logger.info(`Thumbnail generated: ${thumbnailPath}`);
  return thumbnailPath;
}

async function convertImage(
  imagePath: string,
  format: 'jpg' | 'png' | 'webp',
  outputDir: string,
): Promise<string> {
  logger.info(`Converting image to ${format}`);

  const outputPath = path.join(outputDir, `preview_final_${Date.now()}.${format}`);
  let converter = sharp(imagePath);

  switch (format) {
    case 'jpg':
      converter = converter.jpeg({ quality: 85, progressive: true });
      break;
    case 'png':
      converter = converter.png({ compressionLevel: 9 });
      break;
    case 'webp':
      converter = converter.webp({ quality: 80 });
      break;
  }

  await converter.toFile(outputPath);
  logger.info(`Image converted: ${outputPath}`);

  return outputPath;
}

function getMockupType(platform: string): 'laptop' | 'mobile' | 'tablet' {
  switch (platform) {
    case 'shopify':
    case 'wordpress':
      return 'laptop';
    case 'framer':
      return 'tablet';
    case 'html-tailwind':
      return 'laptop';
    default:
      return 'laptop';
  }
}

export async function addWatermark(
  imagePath: string,
  text: string,
  outputDir: string,
): Promise<string> {
  logger.info(`Adding watermark: "${text}"`);

  const watermarkedPath = path.join(outputDir, `watermarked_${Date.now()}.jpg`);

  // Create SVG text overlay
  const svgText = `
    <svg width="1200" height="100">
      <text x="50%" y="50%" text-anchor="middle" dy=".3em"
            font-size="48" font-family="Arial" fill="rgba(255,255,255,0.3)">
        ${text}
      </text>
    </svg>
  `;

  // Apply watermark
  await sharp(imagePath)
    .composite([
      {
        input: Buffer.from(svgText),
        gravity: 'southeast' as any,
      },
    ])
    .toFile(watermarkedPath);

  logger.info(`Watermark added: ${watermarkedPath}`);
  return watermarkedPath;
}
