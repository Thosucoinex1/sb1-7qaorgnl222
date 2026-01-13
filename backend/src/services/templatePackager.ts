import AdmZip from 'adm-zip';
import fs from 'fs/promises';
import path from 'path';
import { createLogger } from '../utils/logger';
import { GeneratedTemplate } from './templateGenerator';

const logger = createLogger('templatePackager');

export interface PackagedTemplate {
  zip_path: string;
  zip_size: number;
  file_count: number;
  checksum: string;
}

export async function packageTemplate(
  template: GeneratedTemplate,
  outputDir: string,
): Promise<PackagedTemplate> {
  logger.info(`Packaging template for niche: ${template.metadata.niche}`);

  const zip = new AdmZip();
  const tempDir = path.join(outputDir, `temp_${Date.now()}`);

  try {
    // Create temp directory
    await fs.mkdir(tempDir, { recursive: true });

    // Write all files to temp directory
    for (const [filePath, content] of template.files) {
      const fullPath = path.join(tempDir, filePath);
      const fileDir = path.dirname(fullPath);

      await fs.mkdir(fileDir, { recursive: true });
      await fs.writeFile(fullPath, content, 'utf8');

      logger.info(`Added file to package: ${filePath}`);
    }

    // Add metadata file
    const metadataJson = JSON.stringify(template.metadata, null, 2);
    await fs.writeFile(path.join(tempDir, 'metadata.json'), metadataJson, 'utf8');

    // Add all files to zip
    const files = await getAllFilesRecursive(tempDir);
    for (const file of files) {
      const relativePath = path.relative(tempDir, file);
      const fileContent = await fs.readFile(file);
      zip.addFile(relativePath, fileContent);
    }

    // Save zip file
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    const zipFileName = `template_${template.metadata.niche}_${timestamp}.zip`;
    const zipPath = path.join(outputDir, zipFileName);

    await fs.mkdir(outputDir, { recursive: true });
    zip.writeZip(zipPath);

    // Get file stats
    const stats = await fs.stat(zipPath);
    const checksum = await calculateChecksum(zipPath);

    logger.info(`Template packaged successfully: ${zipPath} (${stats.size} bytes, ${files.length} files)`);

    // Clean up temp directory
    await fs.rm(tempDir, { recursive: true, force: true });

    return {
      zip_path: zipPath,
      zip_size: stats.size,
      file_count: files.length,
      checksum,
    };
  } catch (error) {
    // Clean up on error
    await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
    logger.error('Template packaging failed:', error);
    throw error;
  }
}

async function getAllFilesRecursive(dir: string): Promise<string[]> {
  const files: string[] = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await getAllFilesRecursive(fullPath)));
    } else {
      files.push(fullPath);
    }
  }

  return files;
}

async function calculateChecksum(filePath: string): Promise<string> {
  const crypto = await import('crypto');
  const content = await fs.readFile(filePath);
  return crypto.createHash('sha256').update(content).digest('hex');
}

export async function extractTemplate(zipPath: string, outputDir: string): Promise<void> {
  logger.info(`Extracting template from: ${zipPath}`);

  const zip = new AdmZip(zipPath);
  zip.extractAllTo(outputDir, true);

  logger.info(`Template extracted to: ${outputDir}`);
}

export async function validateZipIntegrity(zipPath: string): Promise<boolean> {
  try {
    const zip = new AdmZip(zipPath);
    const entries = zip.getEntries();

    if (entries.length === 0) {
      logger.warn('ZIP file is empty');
      return false;
    }

    // Check for critical files based on template type
    const hasMetadata = entries.some((e) => e.entryName === 'metadata.json');

    if (!hasMetadata) {
      logger.warn('ZIP missing metadata.json');
      return false;
    }

    logger.info(`ZIP validation passed: ${entries.length} files`);
    return true;
  } catch (error) {
    logger.error('ZIP validation failed:', error);
    return false;
  }
}
