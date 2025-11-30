import { Controller, Post, Body, UseGuards, Request, Get, Param } from '@nestjs/common';
import { FriendsService } from './friends.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('friends')
@UseGuards(JwtAuthGuard)
export class FriendsController {
    constructor(private readonly friendsService: FriendsService) { }

    @Post('send')
    async sendRequest(@Request() req, @Body('receiverId') receiverId: string) {
        return this.friendsService.sendRequest(req.user.id, receiverId);
    }

    @Post('accept/:id')
    async acceptRequest(@Request() req, @Param('id') id: string) {
        console.log(`Controller acceptRequest: id=${id}, user=${JSON.stringify(req.user)}`);
        return this.friendsService.acceptRequest(id, req.user.id);
    }

    @Post('reject/:id')
    async rejectRequest(@Request() req, @Param('id') id: string) {
        return this.friendsService.rejectRequest(id, req.user.id);
    }

    @Get('list')
    async getFriends(@Request() req) {
        return this.friendsService.getFriends(req.user.id);
    }

    @Get('pending')
    async getPendingRequests(@Request() req) {
        return this.friendsService.getPendingRequests(req.user.id);
    }
}
