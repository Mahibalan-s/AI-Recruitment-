import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Job } from './job.schema';
import { CreateJobDto, UpdateJobDto } from './job.dto';

function slugify(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

@Injectable()
export class JobsService {
  constructor(@InjectModel(Job.name) private readonly jobModel: Model<Job>) {}

  private ensureOwnership(job: Job, companyId: string) {
    if (job.companyId.toString() !== companyId) {
      throw new ForbiddenException('You do not own this job');
    }
  }

  async create(companyId: string, companyName: string, dto: CreateJobDto) {
    const baseSlug = slugify(dto.title);
    const random = Math.random().toString(36).slice(2, 6);
    const publicSlug = `${baseSlug}-${random}`;

    const job = await this.jobModel.create({
      title: dto.title,
      description: dto.description,
      companyId: new Types.ObjectId(companyId),
      companyName,
      requirements: dto.requirements,
      applicationForm: dto.applicationForm,
      status: 'active',
      type: dto.type,
      publicSlug,
      applicationDeadline: new Date(dto.applicationDeadline),
      totalApplications: 0,
    });

    return job;
  }

  async findAll(companyId: string) {
    return this.jobModel.find({ companyId }).sort({ createdAt: -1 }).exec();
  }

  async findById(id: string) {
    const job = await this.jobModel.findById(id).exec();
    if (!job) {
      throw new NotFoundException('Job not found');
    }
    return job;
  }

  async findBySlug(slug: string) {
    const job = await this.jobModel.findOne({ publicSlug: slug }).exec();
    if (!job) {
      throw new NotFoundException('Job not found');
    }
    return job;
  }

  async update(id: string, companyId: string, dto: UpdateJobDto) {
    const job = await this.findById(id);
    this.ensureOwnership(job, companyId);

    if ((dto as any).applicationDeadline) {
      (dto as any).applicationDeadline = new Date((dto as any).applicationDeadline);
    }

    Object.assign(job, dto);
    await job.save();
    return job;
  }

  async close(id: string, companyId: string) {
    const job = await this.findById(id);
    this.ensureOwnership(job, companyId);
    job.status = 'closed';
    await job.save();
    return job;
  }
}

