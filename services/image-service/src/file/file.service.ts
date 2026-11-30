import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import * as path from 'path';
import * as os from 'os';
import * as fs from 'fs';
import { randomUUID } from 'node:crypto';
import { exiftool } from 'exiftool-vendored';
import { StorageService } from '../storage/storage.service.js';
import sharp from 'sharp';
import { fileTypeFromBuffer } from 'file-type';
import convert from 'heic-convert';
import { RedisService } from '../common/services/redis/redis.service.js';

@Injectable()
export class FileService {
  constructor(
    private readonly storage: StorageService,
    private readonly redisService: RedisService,
  ) {}

  async upload(file: Express.Multer.File) {
    const type = await fileTypeFromBuffer(file.buffer);
    if (
      !type ||
      !['image/jpeg', 'image/png', 'image/webp', 'image/heic'].includes(
        type.mime,
      )
    ) {
      throw new BadRequestException('Допустимы только JPEG, PNG, WebP и HEIC');
    }

    const key = `${randomUUID()}.jpg`;

    const tmpPath = path.join(
      os.tmpdir(),
      `${randomUUID()}${path.extname(file.originalname)}`,
    );
    await fs.promises.writeFile(tmpPath, file.buffer);

    let coordinates: string | null = null;
    try {
      const tags = await exiftool.read(tmpPath);
      if (tags.GPSLatitude != null && tags.GPSLongitude != null) {
        coordinates = `${tags.GPSLatitude}, ${tags.GPSLongitude}`;
      }
    } finally {
      await fs.promises.unlink(tmpPath).catch(() => {});
    }

    const source: Buffer =
      type.mime === 'image/heic'
        ? await this.heicToJpeg(file.buffer)
        : file.buffer;

    let output: Buffer;
    try {
      output = await sharp(source, { limitInputPixels: 50_000_000 })
        .rotate()
        .resize({ width: 1200, withoutEnlargement: true })
        .jpeg({ quality: 75 })
        .toBuffer();
    } catch {
      throw new BadRequestException('Не удалось обработать изображение');
    }

    await this.redisService.zset(key);

    await this.storage.upload(key, output, 'image/jpeg');
    return { key, coordinates };
  }
  async getImage(id: string) {
    const exists = await this.storage.exists(id);
    if (!exists) {
      throw new NotFoundException('Изображение не найдено');
    }
    return { url: await this.storage.getUrl(id) };
  }

  async deleteImage(id: string) {
    const result = await this.storage.delete(id);
    return result;
  }

  private async heicToJpeg(buffer: Buffer): Promise<Buffer> {
    const out = await convert({ buffer, format: 'JPEG', quality: 0.9 });
    return Buffer.from(out);
  }
}
