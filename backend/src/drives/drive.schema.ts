import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type DriveStatus = 'upcoming' | 'active' | 'completed';

@Schema({ _id: false })
class EligibilityCriteria {
  @Prop()
  minCGPA: number;

  @Prop({ type: [String], default: [] })
  allowedBranches: string[];

  @Prop()
  maxBacklogs: number;

  @Prop()
  graduationYear: number;
}

@Schema({ timestamps: true })
export class CampusDrive extends Document {
  @Prop()
  name: string;

  @Prop({ type: Types.ObjectId, ref: 'Job' })
  jobId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  collegeId: Types.ObjectId;

  @Prop()
  collegeName: string;

  @Prop()
  coordinatorName: string;

  @Prop()
  coordinatorEmail: string;

  @Prop()
  driveDate: Date;

  @Prop({ type: EligibilityCriteria, _id: false })
  eligibilityCriteria: EligibilityCriteria;

  @Prop({ enum: ['upcoming', 'active', 'completed'], default: 'upcoming' })
  status: DriveStatus;

  @Prop({ default: 0 })
  totalStudentsUploaded: number;
}

export const CampusDriveSchema = SchemaFactory.createForClass(CampusDrive);

