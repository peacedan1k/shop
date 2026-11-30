import { Module } from '@nestjs/common';
import { s3Provider } from './s3.provider.js';
import { StorageService } from './storage.service.js';

@Module({
  providers: [s3Provider, StorageService],
  exports: [StorageService],
})
export class StorageModule {}
