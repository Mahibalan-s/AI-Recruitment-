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
import { ApplicationService } from './application.service';
import { CreateApplicationDto } from './application.dto';
import { JobsService } from '../jobs/jobs.service';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@Controller('applications')
export class ApplicationController {
  constructor(
    private readonly applicationService: ApplicationService,
    private readonly jobsService: JobsService,
  ) {}

  @Post('apply/:slug')
  async applyPublic(@Param('slug') slug: string, @Body() body: Omit<CreateApplicationDto, 'source'>) {
    const job = await this.jobsService.findBySlug(slug);
    if (job.status === 'closed') {
      return {
        success: false,
        data: null,
        message: 'This job is no longer accepting applications',
      };
    }

    const dto: CreateApplicationDto = {
      ...body,
      source: 'off_campus',
    };

    const app = await this.applicationService.create(job._id.toString(), dto);
    return { success: true, data: app, message: 'Application submitted' };
  }

  @Post('bulk-upload')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('college_admin')
  async bulkUpload(@Req() req: any, @Body() body: { jobId: string; applications: any[] }) {
    const { jobId, applications } = body;
    const collegeId = req.user.userId;
    const collegeName = req.user.email;

    const created = await this.applicationService.bulkCreate(jobId, collegeId, collegeName, applications);
    return {
      success: true,
      data: { uploaded: created.length },
      message: 'Bulk applications created',
    };
  }

  @Get('job/:jobId')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('company_hr')
  async byJob(@Param('jobId') jobId: string, @Req() req: any) {
    const apps = await this.applicationService.findByJob(jobId, req.user.userId);
    return { success: true, data: apps, message: 'Applications fetched' };
  }

  @Get('my')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('candidate')
  async myApplications(@Req() req: any) {
    const apps = await this.applicationService.findByCandidateEmail(req.user.email);
    return { success: true, data: apps, message: 'Applications fetched' };
  }

  @Patch(':id/status')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('company_hr', 'super_admin')
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: string; rejectionReason?: string },
  ) {
    const app = await this.applicationService.updateStatus(id, body.status as any, {
      rejectionReason: body.rejectionReason,
    });
    return { success: true, data: app, message: 'Status updated' };
  }

  @Get('job/:jobId/shortlist')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('company_hr')
  async getShortlist(@Param('jobId') jobId: string, @Req() req: any) {
    const candidates = await this.applicationService.getShortlistedCandidates(jobId, req.user.userId);
    return { success: true, data: candidates, message: 'Shortlisted candidates fetched' };
  }
}

