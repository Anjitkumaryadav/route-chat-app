import { create } from 'zustand';

interface Message {
    id: string;
    senderId: string;
    receiverId: string;
    message: string;
    type: 'text' | 'image' | 'audio';
    createdAt: string;
}

interface ChatState {
    messages: Message[];
    activeChatUserId: string | null;
    isTyping: boolean;
    setMessages: (messages: Message[]) => void;
    addMessage: (message: Message) => void;
    setActiveChatUserId: (id: string | null) => void;
    setTyping: (isTyping: boolean) => void;
}

export const useChatStore = create<ChatState>((set) => ({
    messages: [],
    activeChatUserId: null,
    isTyping: false,
    setMessages: (messages) => set({ messages }),
    addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
    setActiveChatUserId: (id) => set({ activeChatUserId: id }),
    setTyping: (isTyping) => set({ isTyping }),
}));
