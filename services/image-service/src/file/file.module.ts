import { Module } from '@nestjs/common';
import { FileService } from './file.service.js';
import { FileController } from './file.controller.js';
import { StorageModule } from '../storage/storage.module.js';
import { CleanupService } from '../common/services/cleanup.service.js';

@Module({
  imports: [StorageModule],
  controllers: [FileController],
  providers: [FileService, CleanupService],
})
export class FileModule {}
