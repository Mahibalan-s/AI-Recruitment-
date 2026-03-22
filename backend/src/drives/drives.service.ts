import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CampusDrive } from './drive.schema';
import { Job } from '../jobs/job.schema';
import { UploadService } from '../upload/upload.service';
import { ApplicationService } from '../application/application.service';

@Injectable()
export class DrivesService {
  constructor(
    @InjectModel(CampusDrive.name) private readonly driveModel: Model<CampusDrive>,
    @InjectModel(Job.name) private readonly jobModel: Model<Job>,
    private readonly uploadService: UploadService,
    private readonly applicationService: ApplicationService,
  ) {}

  async create(collegeId: string, collegeName: string, body: any) {
    const drive = await this.driveModel.create({
      name: body.name,
      jobId: new Types.ObjectId(body.jobId),
      collegeId: new Types.ObjectId(collegeId),
      collegeName,
      coordinatorName: body.coordinatorName,
      coordinatorEmail: body.coordinatorEmail,
      driveDate: new Date(body.driveDate),
      eligibilityCriteria: body.eligibilityCriteria,
      status: 'upcoming',
      totalStudentsUploaded: 0,
    });
    return drive;
  }

  async findByCollege(collegeId: string) {
    return this.driveModel
      .find({ collegeId: new Types.ObjectId(collegeId) })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findById(id: string) {
    const drive = await this.driveModel.findById(id).exec();
    if (!drive) throw new NotFoundException('Drive not found');
    return drive;
  }

  async uploadResumes(
    driveId: string,
    collegeId: string,
    files: Express.Multer.File[],
  ): Promise<{ uploaded: number; failed: number; errors: string[] }> {
    const drive = await this.findById(driveId);
    if (drive.collegeId.toString() !== collegeId) {
      throw new ForbiddenException('You do not own this drive');
    }

    const job = await this.jobModel.findById(drive.jobId).exec();
    if (!job) throw new NotFoundException('Job not found for drive');

    let uploaded = 0;
    let failed = 0;
    const errors: string[] = [];
    const applicationsPayload: {
      candidateName: string;
      candidateEmail: string;
      candidatePhone: string;
      resumeUrl: string;
      resumeFilename: string;
    }[] = [];

    for (const file of files) {
      try {
        const upload = await this.uploadService.uploadResume(file);
        const nameFromFile = file.originalname
          .replace(/\.[^/.]+$/, '')
          .replace(/[_\-]+/g, ' ')
          .trim();

        applicationsPayload.push({
          candidateName: nameFromFile || 'Unknown',
          candidateEmail: 'unknown@example.com',
          candidatePhone: 'NA',
          resumeUrl: upload.url,
          resumeFilename: upload.filename,
        });
        uploaded += 1;
      } catch (e: any) {
        failed += 1;
        errors.push(`${file.originalname}: ${e.message}`);
      }
    }

    if (applicationsPayload.length > 0) {
      await this.applicationService.bulkCreate(
        drive.jobId.toString(),
        collegeId,
        drive.collegeName,
        applicationsPayload,
      );
      drive.totalStudentsUploaded += applicationsPayload.length;
      await drive.save();
    }

    return { uploaded, failed, errors };
  }
}

