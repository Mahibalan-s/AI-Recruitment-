import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Application } from './application.schema';
import { CreateApplicationDto } from './application.dto';
import { Job } from '../jobs/job.schema';

@Injectable()
export class ApplicationService {
  constructor(
    @InjectModel(Application.name) private readonly applicationModel: Model<Application>,
    @InjectModel(Job.name) private readonly jobModel: Model<Job>,
  ) {}

  async create(jobId: string, dto: CreateApplicationDto) {
    const job = await this.jobModel.findById(jobId).exec();
    if (!job) {
      throw new NotFoundException('Job not found');
    }

    const application = await this.applicationModel.create({
      jobId: job._id,
      jobTitle: job.title,
      companyId: job.companyId,
      companyName: job.companyName,
      candidateId: null,
      candidateName: dto.candidateName,
      candidateEmail: dto.candidateEmail,
      candidatePhone: dto.candidatePhone,
      resumeUrl: dto.resumeUrl,
      resumeFilename: dto.resumeFilename,
      formData: dto.formData ?? {},
      source: dto.source,
      status: 'applied',
    });

    job.totalApplications += 1;
    await job.save();

    return application;
  }

  async bulkCreate(
    jobId: string,
    collegeId: string,
    collegeName: string,
    applications: {
      candidateName: string;
      candidateEmail: string;
      candidatePhone: string;
      resumeUrl: string;
      resumeFilename: string;
    }[],
  ) {
    const job = await this.jobModel.findById(jobId).exec();
    if (!job) {
      throw new NotFoundException('Job not found');
    }

    const docs = applications.map((a) => ({
      jobId: job._id,
      jobTitle: job.title,
      companyId: job.companyId,
      companyName: job.companyName,
      candidateId: null,
      candidateName: a.candidateName,
      candidateEmail: a.candidateEmail,
      candidatePhone: a.candidatePhone,
      resumeUrl: a.resumeUrl,
      resumeFilename: a.resumeFilename,
      formData: {},
      source: 'campus',
      collegeId: new Types.ObjectId(collegeId),
      collegeName,
      status: 'applied',
    }));

    const created = await this.applicationModel.insertMany(docs);
    job.totalApplications += created.length;
    await job.save();
    return created;
  }

  async findByJob(jobId: string, companyId: string) {
    const job = await this.jobModel.findById(jobId).exec();
    if (!job) throw new NotFoundException('Job not found');
    if (job.companyId.toString() !== companyId) {
      throw new ForbiddenException('You do not own this job');
    }

    return this.applicationModel
      .find({ jobId: job._id })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findByCandidateEmail(candidateEmail: string) {
    return this.applicationModel
      .find({ candidateEmail: candidateEmail.toLowerCase() })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findById(id: string) {
    const app = await this.applicationModel.findById(id).exec();
    if (!app) throw new NotFoundException('Application not found');
    return app;
  }

  async updateStatus(
    id: string,
    status:
      | 'applied'
      | 'screening'
      | 'shortlisted'
      | 'test_invited'
      | 'test_completed'
      | 'test_passed'
      | 'final_round'
      | 'hired'
      | 'rejected',
    extra?: { rejectionReason?: string },
  ) {
    const app = await this.findById(id);
    app.status = status;
    if (extra?.rejectionReason) {
      app.rejectionReason = extra.rejectionReason;
    }
    await app.save();
    return app;
  }

  async getShortlistedCandidates(jobId: string, companyId: string) {
    const job = await this.jobModel.findById(jobId).exec();
    if (!job) throw new NotFoundException('Job not found');
    if (job.companyId.toString() !== companyId) {
      throw new ForbiddenException('You do not own this job');
    }

    const applications = await this.applicationModel
      .find({ jobId: job._id, status: { $ne: 'rejected' } })
      .exec();

    // Calculate match score for each application
    const scoredApplications = applications.map((app) => {
      const score = this.calculateMatchScore(app, job);
      return {
        ...app.toObject(),
        matchScore: score.total,
        scoreBreakdown: score.breakdown,
      };
    });

    // Sort by match score in descending order
    return scoredApplications.sort((a, b) => b.matchScore - a.matchScore);
  }

  private calculateMatchScore(
    application: any,
    job: any,
  ): { total: number; breakdown: { skills: number; experience: number; education: number } } {
    const breakdown = {
      skills: 0,
      experience: 0,
      education: 0,
    };

    // Skills matching (40% weight)
    if (job.requirements?.skills && job.requirements.skills.length > 0) {
      const requiredSkills = job.requirements.skills.map((s: string) => s.toLowerCase());
      const candidateData = JSON.stringify(application.formData).toLowerCase();
      const resumeText = application.resumeFilename?.toLowerCase() || '';

      let matchedCount = 0;
      const matchedSkills = [];

      requiredSkills.forEach((skill: string) => {
        if (candidateData.includes(skill) || resumeText.includes(skill)) {
          matchedCount++;
          matchedSkills.push(skill);
        }
      });

      breakdown.skills = (matchedCount / requiredSkills.length) * 40;
      application.matchedSkills = matchedSkills;
    }

    // Experience matching (30% weight)
    if (job.requirements?.minExperience) {
      const candidateExperience = this.extractExperience(application.formData);
      const experienceRequired = job.requirements.minExperience;

      if (candidateExperience >= experienceRequired) {
        breakdown.experience = 30;
      } else {
        breakdown.experience = (candidateExperience / experienceRequired) * 30;
      }
    }

    // Education matching (30% weight)
    if (job.requirements?.education) {
      const candidateEducation = application.formData.get('education') || '';
      const requiredEducation = job.requirements.education.toLowerCase();

      if (candidateEducation.toLowerCase().includes(requiredEducation)) {
        breakdown.education = 30;
      } else if (
        (requiredEducation.includes('bachelor') && candidateEducation.toLowerCase().includes('master')) ||
        (requiredEducation.includes('12th') &&
          (candidateEducation.toLowerCase().includes('bachelor') ||
            candidateEducation.toLowerCase().includes('master')))
      ) {
        breakdown.education = 20; // Partial match for higher education
      }
    }

    const total = breakdown.skills + breakdown.experience + breakdown.education;
    return { total: Math.round(total), breakdown };
  }

  private extractExperience(formData: Map<string, string>): number {
    // Try to find experience from form data
    for (const [key, value] of formData.entries()) {
      if (key.toLowerCase().includes('experience') || key.toLowerCase().includes('years')) {
        const match = value.match(/(\d+)/);
        if (match) {
          return parseInt(match[1], 10);
        }
      }
    }
    return 0;
  }
}

