import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthGuard } from './auth.guard';
import { UsersModule } from '../users/users.module';
import { TokenModule } from '../token/token.module';
import { ValidationService } from '../validation/validation.service';

@Module({
  imports: [UsersModule, TokenModule],
  controllers: [AuthController],
  providers: [AuthService, AuthGuard, ValidationService],
  exports: [AuthGuard],
})
export class AuthModule {}