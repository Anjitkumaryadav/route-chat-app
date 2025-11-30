import { Controller, Get, UseGuards, Request, Param } from '@nestjs/common';
import { ChatService } from './chat.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
    constructor(private readonly chatService: ChatService) { }

    @Get('messages/:userId')
    async getMessages(@Request() req, @Param('userId') otherUserId: string) {
        return this.chatService.getMessages(req.user.id, otherUserId);
    }
}
