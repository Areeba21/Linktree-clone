import { writeFile, mkdir, unlink } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

export interface UploadResult {
  success: boolean;
  url?: string;
  filename?: string;
  size?: number;
  error?: string;
}

export interface FileUploadOptions {
  maxSize?: number; // in bytes
  allowedTypes?: string[];
  quality?: number; // for image compression (0.1-1.0)
}

const DEFAULT_OPTIONS: FileUploadOptions = {
  maxSize: 5 * 1024 * 1024, // 5MB
  allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'],
  quality: 0.85
};

export class FileUploadService {
  private uploadDir: string;
  private publicPath: string;

  constructor() {
    this.uploadDir = path.join(process.cwd(), 'public', 'uploads');
    this.publicPath = '/uploads';
  }

  async ensureUploadDirectory(subDir?: string): Promise<void> {
    const targetDir = subDir ? path.join(this.uploadDir, subDir) : this.uploadDir;

    if (!existsSync(targetDir)) {
      await mkdir(targetDir, { recursive: true });
    }
  }

  async validateFile(file: File, options: FileUploadOptions = DEFAULT_OPTIONS): Promise<{ valid: boolean; error?: string }> {
    // Check file size
    if (options.maxSize && file.size > options.maxSize) {
      return {
        valid: false,
        error: `File size exceeds limit of ${Math.round(options.maxSize / (1024 * 1024))}MB`
      };
    }

    // Check file type
    if (options.allowedTypes && !options.allowedTypes.includes(file.type)) {
      return {
        valid: false,
        error: `File type ${file.type} is not allowed. Allowed types: ${options.allowedTypes.join(', ')}`
      };
    }

    // Check if file is actually an image by reading magic bytes
    try {
      const buffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(buffer);

      if (uint8Array.length < 4) {
        return { valid: false, error: 'File appears to be corrupted' };
      }

      // Basic magic byte checks for common image formats
      const isJPEG = uint8Array[0] === 0xFF && uint8Array[1] === 0xD8;
      const isPNG = uint8Array[0] === 0x89 && uint8Array[1] === 0x50 && uint8Array[2] === 0x4E && uint8Array[3] === 0x47;
      const isGIF = uint8Array[0] === 0x47 && uint8Array[1] === 0x49 && uint8Array[2] === 0x46;
      const isWebP = uint8Array[8] === 0x57 && uint8Array[9] === 0x45 && uint8Array[10] === 0x42 && uint8Array[11] === 0x50;

      if (!isJPEG && !isPNG && !isGIF && !isWebP) {
        return { valid: false, error: 'File does not appear to be a valid image' };
      }

    } catch (error) {
      return { valid: false, error: 'Failed to validate file format' };
    }

    return { valid: true };
  }

  generateFileName(originalName: string, userId: string): string {
    const ext = path.extname(originalName).toLowerCase();
    const uuid = uuidv4();
    const timestamp = Date.now();
    return `${userId}_${timestamp}_${uuid}${ext}`;
  }

  async uploadFile(
    file: File,
    userId: string,
    type: 'profile' | 'background',
    options: FileUploadOptions = DEFAULT_OPTIONS
  ): Promise<UploadResult> {
    try {
      // Validate file
      const validation = await this.validateFile(file, options);
      if (!validation.valid) {
        return { success: false, error: validation.error };
      }

      // Ensure upload directory exists
      await this.ensureUploadDirectory(type);

      // Generate unique filename
      const filename = this.generateFileName(file.name, userId);
      const filePath = path.join(this.uploadDir, type, filename);
      const publicUrl = `${this.publicPath}/${type}/${filename}`;

      // Convert file to buffer and save
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      await writeFile(filePath, buffer);

      return {
        success: true,
        url: publicUrl,
        filename: filename,
        size: file.size
      };

    } catch (error) {
      console.error('File upload error:', error);
      return {
        success: false,
        error: 'Failed to upload file. Please try again.'
      };
    }
  }

  async deleteFile(filename: string, type: 'profile' | 'background'): Promise<boolean> {
    try {
      const filePath = path.join(this.uploadDir, type, filename);

      if (existsSync(filePath)) {
        await unlink(filePath);
        return true;
      }

      return false;
    } catch (error) {
      console.error('File deletion error:', error);
      return false;
    }
  }

  extractFilename(url: string): string | null {
    try {
      return path.basename(url);
    } catch {
      return null;
    }
  }
}

export const fileUploadService = new FileUploadService();