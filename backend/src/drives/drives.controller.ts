import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
  Req,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { DrivesService } from './drives.service';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@Controller('drives')
export class DrivesController {
  constructor(private readonly drivesService: DrivesService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('college_admin')
  async create(@Req() req: any, @Body() body: any) {
    const drive = await this.drivesService.create(req.user.userId, req.user.email, body);
    return { success: true, data: drive, message: 'Drive created' };
  }

  @Get()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('college_admin')
  async myDrives(@Req() req: any) {
    const drives = await this.drivesService.findByCollege(req.user.userId);
    return { success: true, data: drives, message: 'Drives fetched' };
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('college_admin', 'company_hr')
  async getOne(@Param('id') id: string) {
    const drive = await this.drivesService.findById(id);
    return { success: true, data: drive, message: 'Drive fetched' };
  }

  @Post(':id/upload-resumes')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('college_admin')
  @UseInterceptors(AnyFilesInterceptor())
  async uploadResumes(
    @Param('id') id: string,
    @UploadedFiles() files: Express.Multer.File[],
    @Req() req: any,
  ) {
    const result = await this.drivesService.uploadResumes(id, req.user.userId, files);
    return { success: true, data: result, message: 'Bulk resumes processed' };
  }
}

