import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { FriendsModule } from './friends/friends.module';
import { ChatModule } from './chat/chat.module';
import { DatabaseModule } from './database/database.module';

// @Module({
//   imports: [
//     ConfigModule.forRoot({
//       isGlobal: true,
//     }),
//     SequelizeModule.forRoot({
//       dialect: 'postgres',
//       uri: process.env.DATABASE_URL,
//       autoLoadModels: true,
//       synchronize: true, 
//     }),
//     UsersModule,
//     AuthModule,
//     FriendsModule,
//     ChatModule,
//   ],
//   controllers: [AppController],
//   providers: [AppService],
// })

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    UsersModule,
    FriendsModule,
    ChatModule,
    // JwtModule,

  ],
})
export class AppModule { }
