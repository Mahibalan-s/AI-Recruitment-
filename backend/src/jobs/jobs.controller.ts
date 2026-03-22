import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { JobsService } from './jobs.service';
import { CreateJobDto, UpdateJobDto } from './job.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@Controller('jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('company_hr')
  async create(@Req() req: any, @Body() dto: CreateJobDto) {
    const job = await this.jobsService.create(req.user.userId, req.user.email, dto);
    return { success: true, data: job, message: 'Job created' };
  }

  @Get()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('company_hr')
  async getMyJobs(@Req() req: any) {
    const jobs = await this.jobsService.findAll(req.user.userId);
    return { success: true, data: jobs, message: 'Jobs fetched' };
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('company_hr')
  async getOne(@Param('id') id: string) {
    const job = await this.jobsService.findById(id);
    return { success: true, data: job, message: 'Job fetched' };
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('company_hr')
  async update(@Param('id') id: string, @Req() req: any, @Body() dto: UpdateJobDto) {
    const job = await this.jobsService.update(id, req.user.userId, dto);
    return { success: true, data: job, message: 'Job updated' };
  }

  @Post(':id/close')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('company_hr')
  async close(@Param('id') id: string, @Req() req: any) {
    const job = await this.jobsService.close(id, req.user.userId);
    return { success: true, data: job, message: 'Job closed' };
  }

  @Get('public/:slug')
  async getBySlug(@Param('slug') slug: string) {
    const job = await this.jobsService.findBySlug(slug);
    return { success: true, data: job, message: 'Job fetched' };
  }
}

