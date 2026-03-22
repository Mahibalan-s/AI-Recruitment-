import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User } from '../users/user.schema';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
    private readonly jwtService: JwtService,
  ) {}

  private sanitizeUser(user: User) {
    const { password, ...rest } = user.toObject();
    return rest;
  }

  async register(dto: RegisterDto) {
    const existing = await this.userModel.findOne({ email: dto.email.toLowerCase() });
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const hashed = await bcrypt.hash(dto.password, 10);
    const created = await this.userModel.create({
      ...dto,
      email: dto.email.toLowerCase(),
      password: hashed,
    });

    return this.sanitizeUser(created);
  }

  async validateUser(email: string, password: string) {
    const user = await this.userModel.findOne({ email: email.toLowerCase() });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return user;
  }

  async login(dto: LoginDto) {
    const user = await this.validateUser(dto.email, dto.password);
    
    // Ensure user has a role - default to 'candidate' if missing
    let role = user.role;
    if (!role) {
      // Update user with default role if missing
      await this.userModel.updateOne(
        { _id: user._id },
        { $set: { role: 'candidate' } }
      );
      role = 'candidate';
    }

    const payload = { sub: user.id, email: user.email, role };
    const accessToken = await this.jwtService.signAsync(payload);

    const sanitizedUser = this.sanitizeUser(user);
    return {
      accessToken,
      user: { ...sanitizedUser, role },
    };
  }

  async updateUserRole(userId: string, newRole: 'super_admin' | 'college_admin' | 'company_hr' | 'candidate') {
    const updated = await this.userModel.findByIdAndUpdate(
      userId,
      { role: newRole },
      { new: true }
    );
    if (!updated) {
      throw new UnauthorizedException('User not found');
    }
    return this.sanitizeUser(updated);
  }
}

