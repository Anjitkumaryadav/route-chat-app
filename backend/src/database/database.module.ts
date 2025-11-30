import { Module } from '@nestjs/common';
import { createNamespace } from 'cls-hooked';
import { SequelizeModule } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { configuration } from './configuration';
import { User } from 'src/users/models/user.model';
import { ChatMessage } from 'src/chat/models/chat-message.model';
import { FriendRequest } from 'src/friends/models/friend-request.model';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            load: [configuration],
        }),
        SequelizeModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: (config: ConfigService) => {
                Sequelize.useCLS(createNamespace('testingTransaction'));

                // const dialectOptions = {
                //   ssl: { require: true, rejectUnauthorized: false },
                // };
                return {
                    dialect: 'postgres',
                    name: 'testing-framework',
                    host: config.get('adminDbHost') || '127.0.0.1',
                    port: config.get('adminDbPort') || 5432,
                    username: config.get('adminDbUser') || 'postgres',
                    password: config.get('adminDbPassword') || '',
                    database: config.get('adminDbName') || 'route-chat-app',
                    // dialectOptions: config.get('adminDbSSL') ? dialectOptions : {},
                    synchronize: true,
                    autoLoadModels: true,
                    models: [User, ChatMessage, FriendRequest,],
                    logging: console.log,
                };
            },
            inject: [ConfigService],
        }),
    ],
    providers: [],
    exports: [],
})
export class DatabaseModule { }
