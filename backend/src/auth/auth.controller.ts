import {
  Body,
  Controller,
  Get,
  Post,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    const user = await this.authService.register(dto);
    return { success: true, data: user, message: 'Registered successfully' };
  }

  @Post('login')
  async login(@Body() dto: LoginDto) {
    const result = await this.authService.login(dto);
    return { success: true, data: result, message: 'Logged in successfully' };
  }

  @Get('profile')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('super_admin', 'college_admin', 'company_hr', 'candidate')
  async profile(@Req() req: any) {
    return { success: true, data: req.user, message: 'Profile fetched' };
  }

  @Patch('update-role')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('super_admin', 'college_admin', 'company_hr', 'candidate')
  async updateRole(
    @Req() req: any,
    @Body() body: { newRole: 'super_admin' | 'college_admin' | 'company_hr' | 'candidate' }
  ) {
    const userId = req.user.userId;
    const updatedUser = await this.authService.updateUserRole(userId, body.newRole);
    return { success: true, data: updatedUser, message: 'Role updated successfully' };
  }
}

