import {
    WebSocketGateway,
    SubscribeMessage,
    MessageBody,
    ConnectedSocket,
    WebSocketServer,
    OnGatewayConnection,
    OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { AuthService } from '../auth/auth.service';
import { JwtService } from '@nestjs/jwt';

@WebSocketGateway({
    cors: {
        origin: '*',
    },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    constructor(
        private chatService: ChatService,
        private jwtService: JwtService,
    ) { }

    async handleConnection(client: Socket) {
        try {
            const token = client.handshake.auth.token || client.handshake.headers.authorization?.split(' ')[1];
            if (!token) {
                client.disconnect();
                return;
            }
            const payload = this.jwtService.verify(token, { secret: process.env.JWT_SECRET });
            client.data.user = payload;
            client.join(payload.sub); // Join a room with user ID
            console.log(`Client connected: ${client.id}, User: ${payload.sub}`);
        } catch (e) {
            client.disconnect();
        }
    }

    handleDisconnect(client: Socket) {
        console.log(`Client disconnected: ${client.id}`);
    }

    @SubscribeMessage('message')
    async handleMessage(
        @ConnectedSocket() client: Socket,
        @MessageBody() payload: { receiverId: string; message: string; type?: string },
    ) {
        const senderId = client.data.user.sub;
        const savedMessage = await this.chatService.saveMessage(
            senderId,
            payload.receiverId,
            payload.message,
            payload.type,
        );

        // Emit to receiver
        this.server.to(payload.receiverId).emit('message', savedMessage);
        // Emit back to sender (optimistic UI might handle this, but good for confirmation)
        client.emit('message', savedMessage);
    }

    @SubscribeMessage('typing')
    handleTyping(
        @ConnectedSocket() client: Socket,
        @MessageBody() payload: { receiverId: string; isTyping: boolean },
    ) {
        this.server.to(payload.receiverId).emit('typing', {
            userId: client.data.user.sub,
            isTyping: payload.isTyping,
        });
    }

    // WebRTC Signaling
    @SubscribeMessage('call-offer')
    handleCallOffer(
        @ConnectedSocket() client: Socket,
        @MessageBody() payload: { receiverId: string; offer: any; type: 'audio' | 'video' },
    ) {
        this.server.to(payload.receiverId).emit('call-offer', {
            callerId: client.data.user.sub,
            offer: payload.offer,
            type: payload.type,
        });
    }

    @SubscribeMessage('call-answer')
    handleCallAnswer(
        @ConnectedSocket() client: Socket,
        @MessageBody() payload: { callerId: string; answer: any },
    ) {
        this.server.to(payload.callerId).emit('call-answer', {
            responderId: client.data.user.sub,
            answer: payload.answer,
        });
    }

    @SubscribeMessage('call-candidate')
    handleCallCandidate(
        @ConnectedSocket() client: Socket,
        @MessageBody() payload: { receiverId: string; candidate: any },
    ) {
        this.server.to(payload.receiverId).emit('call-candidate', {
            senderId: client.data.user.sub,
            candidate: payload.candidate,
        });
    }

    @SubscribeMessage('call-end')
    handleCallEnd(
        @ConnectedSocket() client: Socket,
        @MessageBody() payload: { receiverId: string },
    ) {
        this.server.to(payload.receiverId).emit('call-end', {
            enderId: client.data.user.sub,
        });
    }
}
