import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type JobStatus = 'draft' | 'active' | 'closed';
export type JobType = 'campus' | 'off_campus' | 'both';

@Schema({ _id: false })
class SalaryRange {
  @Prop()
  min: number;

  @Prop()
  max: number;

  @Prop()
  currency: string;
}

@Schema({ _id: false })
class Requirements {
  @Prop([String])
  skills: string[];

  @Prop()
  minExperience: number;

  @Prop()
  education: string;

  @Prop()
  location: string;

  @Prop({ type: SalaryRange })
  salaryRange: SalaryRange;
}

@Schema({ _id: false })
class ApplicationFormField {
  @Prop()
  name: string;

  @Prop()
  label: string;

  @Prop()
  type: string;

  @Prop()
  required: boolean;
}

@Schema({ _id: false })
class ApplicationForm {
  @Prop({ type: [ApplicationFormField], default: [] })
  fields: ApplicationFormField[];
}

@Schema({ timestamps: true })
export class Job extends Document {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  companyId: Types.ObjectId;

  @Prop({ required: true })
  companyName: string;

  @Prop({ type: Requirements, _id: false })
  requirements: Requirements;

  @Prop({ type: ApplicationForm, _id: false })
  applicationForm: ApplicationForm;

  @Prop({ required: true, enum: ['draft', 'active', 'closed'], default: 'active' })
  status: JobStatus;

  @Prop({ required: true, enum: ['campus', 'off_campus', 'both'], default: 'both' })
  type: JobType;

  @Prop({ unique: true, index: true })
  publicSlug: string;

  @Prop()
  applicationDeadline: Date;

  @Prop({ default: 0 })
  totalApplications: number;
}

export const JobSchema = SchemaFactory.createForClass(Job);

