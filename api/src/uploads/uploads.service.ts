import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import { join, extname } from 'path';
import { writeFile, mkdir } from 'fs/promises';
import { Express } from 'express';
import { AppConfig } from '../config/configuration';

@Injectable()
export class UploadsService {
  private readonly logger = new Logger(UploadsService.name);

  constructor(private readonly config: ConfigService<AppConfig>) {}

  /**
   * Upload a file. In development, stores to local disk.
   * In production, swap this implementation for S3/R2 (multer-s3 or @aws-sdk/client-s3).
   */
  async upload(file: Express.Multer.File): Promise<string> {
    const nodeEnv = this.config.get('nodeEnv', { infer: true }) ?? 'development';

    if (nodeEnv !== 'production') {
      return this.uploadLocal(file);
    }

    // TODO: implement S3/R2 upload in a follow-up task (feat(api/uploads): add S3 storage)
    return this.uploadLocal(file);
  }

  private async uploadLocal(file: Express.Multer.File): Promise<string> {
    const uploadsDir = join(process.cwd(), 'uploads');
    await mkdir(uploadsDir, { recursive: true });

    const filename = `${randomUUID()}${extname(file.originalname)}`;
    const filepath = join(uploadsDir, filename);

    await writeFile(filepath, file.buffer);

    this.logger.debug(`File saved locally: ${filepath}`);
    return `/uploads/${filename}`;
  }
}
