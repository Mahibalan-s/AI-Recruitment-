import { IsEmail, IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateApplicationDto {
  @IsString()
  candidateName: string;

  @IsEmail()
  candidateEmail: string;

  @IsString()
  candidatePhone: string;

  @IsString()
  resumeUrl: string;

  @IsString()
  resumeFilename: string;

  @IsOptional()
  formData?: Record<string, string>;

  @IsEnum(['campus', 'off_campus'] as const)
  source: 'campus' | 'off_campus';
}

export class BulkUploadItemDto {
  @IsString()
  candidateName: string;

  @IsEmail()
  candidateEmail: string;

  @IsString()
  candidatePhone: string;

  @IsString()
  resumeUrl: string;

  @IsString()
  resumeFilename: string;
}

export class BulkUploadDto {
  @IsString()
  collegeId: string;

  @IsString()
  jobId: string;

  // applications array will be validated manually in service if needed
}

