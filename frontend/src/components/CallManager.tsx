import React, { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import Peer from 'simple-peer';
import { useAuthStore } from '@/store/useAuthStore';
import { useCallStore } from '@/store/useCallStore';
import { CallDialog } from '@/components/CallDialog';

export const CallManager = () => {
    const { token, user } = useAuthStore();
    const { isCallActive, incomingCall, outgoingCall, setCallActive, setIncomingCall, setOutgoingCall } = useCallStore();
    const [socket, setSocket] = useState<Socket | null>(null);
    const [stream, setStream] = useState<MediaStream | undefined>(undefined);
    const [remoteStream, setRemoteStream] = useState<MediaStream | undefined>(undefined);
    const [callStatus, setCallStatus] = useState<'incoming' | 'outgoing' | 'active' | null>(null);
    const [callerInfo, setCallerInfo] = useState<{ name: string; id: string } | null>(null);

    const peerRef = useRef<Peer.Instance | null>(null);

    useEffect(() => {
        if (!token) return;

        const newSocket = io('http://localhost:3000', {
            extraHeaders: { Authorization: `Bearer ${token}` },
        });

        newSocket.on('call-offer', (data: any) => {
            console.log('Incoming call offer', data);
            setIncomingCall(data);
            setCallerInfo({ name: 'Caller', id: data.senderId });
            setCallStatus('incoming');
            setCallActive(true);
        });

        newSocket.on('call-answer', (data: any) => {
            console.log('Call answered', data);
            if (peerRef.current) {
                peerRef.current.signal(data.signal);
            }
        });

        newSocket.on('call-candidate', (data: any) => {
            console.log('Ice candidate', data);
            if (peerRef.current) {
                peerRef.current.signal(data.candidate);
            }
        });

        newSocket.on('call-end', () => {
            console.log('Call ended');
            endCall();
        });

        setSocket(newSocket);

        return () => {
            newSocket.disconnect();
        };
    }, [token, setIncomingCall, setCallActive]);

    useEffect(() => {
        if (outgoingCall && !isCallActive) {
            startCall(outgoingCall.userId);
        }
    }, [outgoingCall]);

    const startCall = (userId: string) => {
        setCallStatus('outgoing');
        setCallActive(true);
        setCallerInfo({ name: userId, id: userId });

        navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then((currentStream) => {
            setStream(currentStream);

            const peer = new Peer({
                initiator: true,
                trickle: false,
                stream: currentStream,
            });

            peer.on('signal', (data) => {
                socket?.emit('call-offer', {
                    receiverId: userId,
                    signal: data,
                    type: 'video',
                });
            });

            peer.on('stream', (remoteStream) => {
                setRemoteStream(remoteStream);
                setCallStatus('active');
            });

            peerRef.current = peer;
        });
    };

    const acceptCall = () => {
        setCallStatus('active');
        navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then((currentStream) => {
            setStream(currentStream);

            const peer = new Peer({
                initiator: false,
                trickle: false,
                stream: currentStream,
            });

            peer.on('signal', (data) => {
                socket?.emit('call-answer', {
                    receiverId: incomingCall.senderId,
                    signal: data,
                });
            });

            peer.on('stream', (remoteStream) => {
                setRemoteStream(remoteStream);
            });

            peer.signal(incomingCall.signal);
            peerRef.current = peer;
        });
    };

    const rejectCall = () => {
        socket?.emit('call-end', { receiverId: incomingCall.senderId });
        endCall();
    };

    const endCall = () => {
        setCallActive(false);
        setCallStatus(null);
        setIncomingCall(null);
        setOutgoingCall(null);
        setCallerInfo(null);
        setStream(undefined);
        setRemoteStream(undefined);
        if (peerRef.current) {
            peerRef.current.destroy();
            peerRef.current = null;
        }
        // Stop local stream tracks
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
    };

    return (
        <>
            {isCallActive && (
                <CallDialog
                    isOpen={isCallActive}
                    status={callStatus || 'active'}
                    callerName={callerInfo?.name || 'Unknown'}
                    localStream={stream}
                    remoteStream={remoteStream}
                    onAccept={acceptCall}
                    onReject={rejectCall}
                    onEnd={() => {
                        if (callerInfo) {
                            socket?.emit('call-end', { receiverId: callerInfo.id });
                        }
                        endCall();
                    }}
                />
            )}
        </>
    );
};
