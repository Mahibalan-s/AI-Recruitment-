import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

export type AppRole = 'super_admin' | 'college_admin' | 'company_hr' | 'candidate';

export const Roles = (...roles: AppRole[]) => SetMetadata(ROLES_KEY, roles);

