import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CampusDrive, CampusDriveSchema } from './drive.schema';
import { DrivesService } from './drives.service';
import { DrivesController } from './drives.controller';
import { Job, JobSchema } from '../jobs/job.schema';
import { UploadModule } from '../upload/upload.module';
import { ApplicationModule } from '../application/application.module';

@Module({
  imports: [
    UploadModule,
    ApplicationModule,
    MongooseModule.forFeature([
      { name: CampusDrive.name, schema: CampusDriveSchema },
      { name: Job.name, schema: JobSchema },
    ]),
  ],
  providers: [DrivesService],
  controllers: [DrivesController],
})
export class DrivesModule {}

