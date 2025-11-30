import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ChatMessage } from './models/chat-message.model';
import { Op } from 'sequelize';

@Injectable()
export class ChatService {
    constructor(
        @InjectModel(ChatMessage)
        private chatMessageModel: typeof ChatMessage,
    ) { }

    async saveMessage(senderId: string, receiverId: string, message: string, type: string = 'text') {
        return this.chatMessageModel.create({
            senderId,
            receiverId,
            message,
            type,
        });
    }

    async getMessages(userId1: string, userId2: string) {
        return this.chatMessageModel.findAll({
            where: {
                [Op.or]: [
                    { senderId: userId1, receiverId: userId2 },
                    { senderId: userId2, receiverId: userId1 },
                ],
            },
            order: [['createdAt', 'ASC']],
        });
    }
}
