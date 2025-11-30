import React, { useEffect, useState } from 'react';
import { UserList } from '@/components/UserList';
import { useAuthStore } from '@/store/useAuthStore';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export const HomePage = () => {
    const { token, user, logout } = useAuthStore();
    const navigate = useNavigate();
    const [recommendations, setRecommendations] = useState([]);
    const [friends, setFriends] = useState([]);
    const [pendingRequests, setPendingRequests] = useState([]);

    useEffect(() => {
        if (!token) return;

        const fetchData = async () => {
            try {
                const recRes = await fetch('http://localhost:3000/user/recommend', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (recRes.ok) setRecommendations(await recRes.json());

                const friendRes = await fetch('http://localhost:3000/friends/list', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (friendRes.ok) setFriends(await friendRes.json());

                const pendingRes = await fetch('http://localhost:3000/friends/pending', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (pendingRes.ok) setPendingRequests(await pendingRes.json());
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };
        fetchData();
    }, [token]);

    const handleAddFriend = async (targetUser: any) => {
        try {
            const res = await fetch('http://localhost:3000/friends/send', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ receiverId: targetUser.id }),
            });
            if (res.ok) {
                alert('Friend request sent!');
            } else {
                alert('Failed to send request');
            }
        } catch (error) {
            console.error('Error sending request:', error);
        }
    };

    const handleAccept = async (request: any) => {
        try {
            const res = await fetch(`http://localhost:3000/friends/accept/${request.id}`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                alert('Friend request accepted!');
                window.location.reload();
            }
        } catch (error) {
            console.error('Error accepting request:', error);
        }
    };

    const handleChat = (targetUser: any) => {
        navigate(`/chat/${targetUser.id}`);
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold">Welcome, {user?.name}</h1>
                <div className="flex items-center gap-4">
                    <div className="text-sm text-gray-500">
                        {user?.source} → {user?.destination}
                    </div>
                    <Button variant="outline" onClick={handleLogout}>Sign Out</Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <UserList
                    title="Pending Requests"
                    users={pendingRequests.map((r: any) => r.sender)}
                    onAction={(user) => {
                        const req = pendingRequests.find((r: any) => r.sender.id === user.id);
                        if (req) handleAccept(req);
                    }}
                    actionLabel="Accept"
                />
                <UserList
                    title="Recommended for you"
                    users={recommendations}
                    onAction={handleAddFriend}
                    actionLabel="Add Friend"
                />
                <UserList
                    title="Your Friends"
                    users={friends}
                    onAction={handleChat}
                    actionLabel="Chat"
                />
            </div>
        </div>
    );
};
