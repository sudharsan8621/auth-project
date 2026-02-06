import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { DatabaseModule } from './database/database.module';
import { CryptoModule } from './crypto/crypto.module';
import { TokenModule } from './token/token.module';

@Module({
  imports: [DatabaseModule, CryptoModule, TokenModule, UsersModule, AuthModule],
})
export class AppModule {}