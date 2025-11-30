import { create } from 'zustand';

interface CallState {
    isCallActive: boolean;
    incomingCall: any | null;
    outgoingCall: { userId: string } | null;
    callType: 'audio' | 'video' | null;
    setCallActive: (active: boolean) => void;
    setIncomingCall: (call: any | null) => void;
    setOutgoingCall: (call: { userId: string } | null) => void;
    setCallType: (type: 'audio' | 'video' | null) => void;
}

export const useCallStore = create<CallState>((set) => ({
    isCallActive: false,
    incomingCall: null,
    outgoingCall: null,
    callType: null,
    setCallActive: (active) => set({ isCallActive: active }),
    setIncomingCall: (call) => set({ incomingCall: call }),
    setOutgoingCall: (call) => set({ outgoingCall: call }),
    setCallType: (type) => set({ callType: type }),
}));
