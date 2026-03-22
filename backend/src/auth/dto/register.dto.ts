import { IsEmail, IsEnum, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsEnum(['super_admin', 'college_admin', 'company_hr', 'candidate'] as const)
  role: 'super_admin' | 'college_admin' | 'company_hr' | 'candidate';
}

