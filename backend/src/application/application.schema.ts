import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ApplicationStatus =
  | 'applied'
  | 'screening'
  | 'shortlisted'
  | 'test_invited'
  | 'test_completed'
  | 'test_passed'
  | 'final_round'
  | 'hired'
  | 'rejected';

export type ApplicationSource = 'campus' | 'off_campus';

@Schema({ timestamps: true })
export class Application extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Job', required: true })
  jobId: Types.ObjectId;

  @Prop({ required: true })
  jobTitle: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  companyId: Types.ObjectId;

  @Prop({ required: true })
  companyName: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: false, default: null })
  candidateId: Types.ObjectId | null;

  @Prop({ required: true })
  candidateName: string;

  @Prop({ required: true })
  candidateEmail: string;

  @Prop({ required: true })
  candidatePhone: string;

  @Prop({ required: true })
  resumeUrl: string;

  @Prop()
  resumeFilename: string;

  @Prop({ type: Map, of: String })
  formData: Map<string, string>;

  @Prop({ required: true, enum: ['campus', 'off_campus'] })
  source: ApplicationSource;

  @Prop({ type: Types.ObjectId, ref: 'User', default: null })
  collegeId: Types.ObjectId | null;

  @Prop({ type: String, default: null })
  collegeName: string | null;

  @Prop({
    required: true,
    enum: [
      'applied',
      'screening',
      'shortlisted',
      'test_invited',
      'test_completed',
      'test_passed',
      'final_round',
      'hired',
      'rejected',
    ],
    default: 'applied',
  })
  status: ApplicationStatus;

  @Prop({ type: Number, default: null })
  aiScore: number | null;

  @Prop({
    type: {
      skillsScore: Number,
      experienceScore: Number,
      educationScore: Number,
      extrasScore: Number,
    },
    _id: false,
  })
  aiScoreBreakdown?: {
    skillsScore: number;
    experienceScore: number;
    educationScore: number;
    extrasScore: number;
  };

  @Prop({ type: [String], default: [] })
  matchedSkills: string[];

  @Prop({ type: [String], default: [] })
  missingSkills: string[];

  @Prop({ type: String, default: null })
  rejectionReason: string | null;
}

export const ApplicationSchema = SchemaFactory.createForClass(Application);

