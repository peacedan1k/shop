import {
  Controller,
  FileTypeValidator,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  Get,
  Param,
  Delete,
} from '@nestjs/common';

import { FileService } from './file.service.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { MaxContentLengthGuard } from '../guards/file-size.guard.js';

@Controller('file')
export class FileController {
  constructor(private readonly fileService: FileService) {}

  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1,
        fields: 0,
        parts: 1,
      },
    }),
  )
  @UseGuards(MaxContentLengthGuard)
  @Post()
  uploadFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new FileTypeValidator({
            fileType: /\/(jpg|png|webp|jpeg|heic)$/,
          }),
          new MaxFileSizeValidator({
            maxSize: 1000 * 1000 * 10,
            message: 'Можно загружать не больше 10мб',
          }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    return this.fileService.upload(file);
  }

  @Get(':id')
  async getImage(@Param('id') id: string) {
    return this.fileService.getImage(id);
  }

  @Delete(':id')
  async deleteImage(@Param('id') id: string) {
    return this.fileService.deleteImage(id);
  }
}
