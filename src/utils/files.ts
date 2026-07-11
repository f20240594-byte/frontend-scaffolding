import fs from 'fs-extra';
import path from 'node:path';

/**
 * Ensure directory exists, create if it doesn't
 */
export async function ensureDir(dirPath: string): Promise<void> {
  await fs.ensureDir(dirPath);
}

/**
 * Write file to disk, creating parent directories if needed
 */
export async function writeFile(filePath: string, content: string): Promise<void> {
  await fs.ensureFile(filePath);
  await fs.writeFile(filePath, content, 'utf-8');
}

/**
 * Format project name for npm package
 */
export function formatPackageName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
}

/**
 * Get project directory path
 */
export function getProjectPath(name: string, basePath: string = process.cwd()): string {
  return path.join(basePath, name);
}
