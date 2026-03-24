import fs from 'fs-extra';
import path from 'node:path';
import type { ProjectConfig } from '../config.js';

/**
 * Ensure directory exists, create if it doesn't
 */
export async function ensureDir(dirPath: string): Promise<void> {
  await fs.ensureDir(dirPath);
}

/**
 * Write file to disk, creating parent directories if needed
 */
export async function writeFile(
  filePath: string,
  content: string
): Promise<void> {
  await fs.ensureFile(filePath);
  await fs.writeFile(filePath, content, 'utf-8');
}

/**
 * Read file from disk
 */
export async function readFile(filePath: string): Promise<string> {
  return await fs.readFile(filePath, 'utf-8');
}

/**
 * Copy file from source to destination
 */
export async function copyFile(
  src: string,
  dest: string
): Promise<void> {
  await fs.copy(src, dest);
}

/**
 * Copy directory recursively
 */
export async function copyDir(
  src: string,
  dest: string
): Promise<void> {
  await fs.copy(src, dest, {
    filter: (src) => {
      const relativePath = path.relative(src, src);
      // Skip node_modules and hidden files
      if (relativePath.includes('node_modules')) return false;
      if (relativePath.startsWith('.')) return false;
      return true;
    }
  });
}

/**
 * Check if file exists
 */
export async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Check if directory exists
 */
export async function dirExists(dirPath: string): Promise<boolean> {
  try {
    const stats = await fs.stat(dirPath);
    return stats.isDirectory();
  } catch {
    return false;
  }
}

/**
 * Create project directory structure
 */
export async function createProjectStructure(
  projectPath: string,
  config: ProjectConfig
): Promise<void> {
  const dirs = [
    'src',
    'src/components',
    'src/components/ui',
    'src/contexts',
    'src/hooks',
    'src/lib',
    'src/pages',
    'src/services',
    'src/types',
    'src/styles',
    'public',
    'tests',
  ];

  // Role-based page directories can be created dynamically based on selected roles

  for (const dir of dirs) {
    await ensureDir(path.join(projectPath, dir));
  }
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
