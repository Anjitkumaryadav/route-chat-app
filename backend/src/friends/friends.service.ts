import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { FriendRequest } from './models/friend-request.model';
import { User } from '../users/models/user.model';
import { Op } from 'sequelize';

@Injectable()
export class FriendsService {
    constructor(
        @InjectModel(FriendRequest)
        private friendRequestModel: typeof FriendRequest,
    ) { }

    async sendRequest(senderId: string, receiverId: string) {
        if (senderId === receiverId) {
            throw new BadRequestException('Cannot send friend request to yourself');
        }

        const existingRequest = await this.friendRequestModel.findOne({
            where: {
                [Op.or]: [
                    { senderId, receiverId },
                    { senderId: receiverId, receiverId: senderId },
                ],
            },
        });

        if (existingRequest) {
            throw new BadRequestException('Friend request already exists');
        }

        return this.friendRequestModel.create({
            senderId,
            receiverId,
            status: 'pending',
        });
    }

    async acceptRequest(requestId: string, userId: string) {
        const request = await this.friendRequestModel.findByPk(requestId);
        if (!request) {
            throw new BadRequestException('Request not found');
        }
        console.log(`Accepting request: ${requestId}, User: ${userId}, Receiver: ${request.receiverId}`);
        if (!userId) {
            throw new BadRequestException('User ID not found in request');
        }
        if (String(request.receiverId) !== String(userId)) {
            console.error(`Authorization failed: ${request.receiverId} (${typeof request.receiverId}) !== ${userId} (${typeof userId})`);
            throw new BadRequestException('Not authorized to accept this request');
        }
        request.status = 'accepted';
        return request.save();
    }

    async rejectRequest(requestId: string, userId: string) {
        const request = await this.friendRequestModel.findByPk(requestId);
        if (!request) {
            throw new BadRequestException('Request not found');
        }
        if (String(request.receiverId) !== String(userId)) {
            throw new BadRequestException('Not authorized to reject this request');
        }
        request.status = 'rejected';
        return request.save();
    }

    async getFriends(userId: string) {
        const requests = await this.friendRequestModel.findAll({
            where: {
                status: 'accepted',
                [Op.or]: [
                    { senderId: userId },
                    { receiverId: userId },
                ],
            },
            include: [
                { model: User, as: 'sender' },
                { model: User, as: 'receiver' },
            ],
        });

        return requests.map(req => {
            return req.senderId === userId ? req.receiver : req.sender;
        });
    }

    async getPendingRequests(userId: string) {
        return this.friendRequestModel.findAll({
            where: {
                receiverId: userId,
                status: 'pending',
            },
            include: [{ model: User, as: 'sender' }],
        });
    }
}
