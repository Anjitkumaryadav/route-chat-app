import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface User {
    id: string;
    name: string;
    email: string;
    source: string;
    destination: string;
    avatarUrl?: string;
}

interface UserListProps {
    users: User[];
    title: string;
    onAction: (user: User) => void;
    actionLabel: string;
}

export const UserList = ({ users, title, onAction, actionLabel }: UserListProps) => {
    return (
        <Card className="mb-4">
            <CardContent className="p-4">
                <h3 className="mb-2 font-semibold">{title}</h3>
                {users.length === 0 ? (
                    <p className="text-sm text-gray-500">No users found.</p>
                ) : (
                    <div className="space-y-2">
                        {users.map((user) => (
                            <div key={user.id} className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <Avatar>
                                        <AvatarImage src={user.avatarUrl} />
                                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="text-sm font-medium">{user.name}</p>
                                        <p className="text-xs text-gray-500">{user.source} → {user.destination}</p>
                                    </div>
                                </div>
                                <Button size="sm" onClick={() => onAction(user)}>
                                    {actionLabel}
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
};
