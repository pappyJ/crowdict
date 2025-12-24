import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '@shared/database/entities';
import { AuthModule } from '@modules/auth';
import { UserController } from './user.controller';
import { UserService } from './domain';
import { UserRepository } from './repositories';
import { USER_REPOSITORY, USER_SERVICE } from './interfaces';

@Module({
  imports: [TypeOrmModule.forFeature([User]), forwardRef(() => AuthModule)],
  controllers: [UserController],
  providers: [
    {
      provide: USER_REPOSITORY,
      useClass: UserRepository,
    },
    {
      provide: USER_SERVICE,
      useClass: UserService,
    },
  ],
  exports: [USER_SERVICE],
})
export class UserModule {}
