import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/useAuthStore';
import { useChatStore } from '@/store/useChatStore';
import { useCallStore } from '@/store/useCallStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export const ChatPage = () => {
    const { userId } = useParams<{ userId: string }>();
    const { token, user } = useAuthStore();
    const { messages, setMessages, addMessage } = useChatStore();
    const [socket, setSocket] = useState<Socket | null>(null);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!token) return;

        const newSocket = io('http://localhost:3000', {
            auth: {
                token: token,
            },
        });

        newSocket.on('connect', () => {
            console.log('Connected to socket');
        });

        newSocket.on('message', (message: any) => {
            addMessage(message);
        });

        newSocket.on('typing', (data: any) => {
            if (data.userId === userId) {
                setIsTyping(data.isTyping);
            }
        });

        setSocket(newSocket);

        return () => {
            newSocket.disconnect();
        };
    }, [token, userId, addMessage]);

    useEffect(() => {
        const fetchMessages = async () => {
            if (!userId || !token) return;
            try {
                const res = await fetch(`http://localhost:3000/chat/messages/${userId}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (res.ok) {
                    setMessages(await res.json());
                }
            } catch (error) {
                console.error('Error fetching messages:', error);
            }
        };
        fetchMessages();
    }, [userId, token, setMessages]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = () => {
        if (!input.trim() || !socket || !userId) return;

        const messageData = {
            receiverId: userId,
            message: input,
            type: 'text',
        };

        socket.emit('message', messageData);
        setInput('');
    };

    const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInput(e.target.value);
        if (socket && userId) {
            socket.emit('typing', { receiverId: userId, isTyping: true });
            setTimeout(() => {
                socket.emit('typing', { receiverId: userId, isTyping: false });
            }, 1000);
        }
    };

    return (
        <div className="flex h-screen p-4 gap-4">
            <div className="w-1/4">
                <Card className="h-full">
                    <CardHeader>
                        <CardTitle>Chats</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Active Chat: {userId}</p>
                    </CardContent>
                </Card>
            </div>
            <div className="flex-1 flex flex-col">
                <Card className="flex-1 flex flex-col">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div className="flex items-center space-x-2">
                            <Avatar>
                                <AvatarFallback>{userId?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <CardTitle>Chat with {userId}</CardTitle>
                                {isTyping && <p className="text-xs text-gray-500">Typing...</p>}
                            </div>
                        </div>
                        <Button variant="outline" onClick={() => useCallStore.getState().setOutgoingCall({ userId: userId! })}>Call</Button>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`flex ${msg.senderId === user?.id ? 'justify-end' : 'justify-start'}`}
                            >
                                <div
                                    className={`p-3 rounded-lg max-w-[70%] ${msg.senderId === user?.id ? 'bg-blue-500 text-white' : 'bg-gray-200'
                                        }`}
                                >
                                    {msg.message}
                                </div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </CardContent>
                    <div className="p-4 border-t flex gap-2">
                        <Input
                            value={input}
                            onChange={handleTyping}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Type a message..."
                        />
                        <Button onClick={handleSend}>Send</Button>
                    </div>
                </Card>
            </div>
        </div>
    );
};
