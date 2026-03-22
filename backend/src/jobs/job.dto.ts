import {
  IsArray,
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PartialType } from '@nestjs/mapped-types';

class SalaryRangeDto {
  @IsNumber()
  min: number;

  @IsNumber()
  max: number;

  @IsString()
  currency: string;
}

class RequirementsDto {
  @IsArray()
  @IsString({ each: true })
  skills: string[];

  @IsNumber()
  minExperience: number;

  @IsString()
  education: string;

  @IsString()
  location: string;

  @ValidateNested()
  @Type(() => SalaryRangeDto)
  salaryRange: SalaryRangeDto;
}

export class ApplicationFormFieldDto {
  @IsString()
  name: string;

  @IsString()
  label: string;

  @IsString()
  type: string;

  @IsOptional()
  required?: boolean;
}

class ApplicationFormDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ApplicationFormFieldDto)
  fields: ApplicationFormFieldDto[];
}

export class CreateJobDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @ValidateNested()
  @Type(() => RequirementsDto)
  requirements: RequirementsDto;

  @ValidateNested()
  @Type(() => ApplicationFormDto)
  applicationForm: ApplicationFormDto;

  @IsEnum(['campus', 'off_campus', 'both'] as const)
  type: 'campus' | 'off_campus' | 'both';

  @IsDateString()
  applicationDeadline: string;
}

export class UpdateJobDto extends PartialType(CreateJobDto) {}

