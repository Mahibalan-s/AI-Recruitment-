import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import { UploadService } from './upload.service';

@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('resume')
  @UseGuards(AuthGuard('jwt'))
  @UseInterceptors(FileInterceptor('file'))
  async uploadResume(@UploadedFile() file: Express.Multer.File) {
    const data = await this.uploadService.uploadResume(file);
    return { success: true, data, message: 'Resume uploaded' };
  }

  // Public endpoint for off-campus apply page (no login)
  @Post('resume-public')
  @UseInterceptors(FileInterceptor('file'))
  async uploadResumePublic(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('File is required');
    if (file.mimetype !== 'application/pdf') {
      throw new BadRequestException('Only PDF files are allowed');
    }
    const data = await this.uploadService.uploadResume(file);
    return { success: true, data, message: 'Resume uploaded' };
  }
}

