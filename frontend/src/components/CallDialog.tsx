import React, { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface CallDialogProps {
    isOpen: boolean;
    status: 'incoming' | 'outgoing' | 'active';
    callerName: string;
    callerAvatar?: string;
    localStream?: MediaStream;
    remoteStream?: MediaStream;
    onAccept: () => void;
    onReject: () => void;
    onEnd: () => void;
}

export const CallDialog = ({
    isOpen,
    status,
    callerName,
    callerAvatar,
    localStream,
    remoteStream,
    onAccept,
    onReject,
    onEnd,
}: CallDialogProps) => {
    const localVideoRef = useRef<HTMLVideoElement>(null);
    const remoteVideoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        if (localVideoRef.current && localStream) {
            localVideoRef.current.srcObject = localStream;
        }
    }, [localStream, status]);

    useEffect(() => {
        if (remoteVideoRef.current && remoteStream) {
            remoteVideoRef.current.srcObject = remoteStream;
        }
    }, [remoteStream, status]);

    return (
        <Dialog open={isOpen}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>
                        {status === 'incoming' && `Incoming Call from ${callerName}`}
                        {status === 'outgoing' && `Calling ${callerName}...`}
                        {status === 'active' && `Call with ${callerName}`}
                    </DialogTitle>
                    <DialogDescription>
                        {status === 'active' ? 'Connected' : '...'}
                    </DialogDescription>
                </DialogHeader>
                <div className="flex flex-col items-center justify-center space-y-4 py-4">
                    {status !== 'active' && (
                        <Avatar className="h-24 w-24">
                            <AvatarImage src={callerAvatar} />
                            <AvatarFallback>{callerName.charAt(0)}</AvatarFallback>
                        </Avatar>
                    )}

                    {status === 'active' && (
                        <div className="w-full h-64 bg-black relative rounded-md overflow-hidden">
                            <video
                                ref={remoteVideoRef}
                                autoPlay
                                playsInline
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute bottom-2 right-2 w-24 h-32 bg-gray-800 rounded-md overflow-hidden border-2 border-white">
                                <video
                                    ref={localVideoRef}
                                    autoPlay
                                    playsInline
                                    muted
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        </div>
                    )}
                </div>
                <DialogFooter className="flex justify-center space-x-2">
                    {status === 'incoming' && (
                        <>
                            <Button variant="destructive" onClick={onReject}>Reject</Button>
                            <Button variant="default" onClick={onAccept}>Accept</Button>
                        </>
                    )}
                    {status === 'outgoing' && (
                        <Button variant="destructive" onClick={onEnd}>Cancel</Button>
                    )}
                    {status === 'active' && (
                        <Button variant="destructive" onClick={onEnd}>End Call</Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
