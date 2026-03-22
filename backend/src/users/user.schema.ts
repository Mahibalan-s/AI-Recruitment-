import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserRole = 'super_admin' | 'college_admin' | 'company_hr' | 'candidate';

@Schema({ timestamps: true })
export class User extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, index: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({ required: true, enum: ['super_admin', 'college_admin', 'company_hr', 'candidate'] })
  role: UserRole;

  @Prop({ default: false })
  isApproved: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);

