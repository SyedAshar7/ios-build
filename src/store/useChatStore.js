import { create } from "zustand";
import { getToken } from "../utils/tokenStorage";
import { BASE_URL } from "../utils/appConfig";

const chatUrl = `${BASE_URL}/chats`;

export const useChatStore = create((set) => ({
    chats: [],
    chatLoading: false,
    selectedChat: null,
    currecntChatReceiver: null,
    onlineUsers: {},

    fetchAllChats: async () => {
        try {
            set({ chatLoading: true });
            const response = await fetch(chatUrl, {
                headers: {
                    Authorization: `Bearer ${await getToken()}`,
                },
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to fetch messages');
            }

            const data = await response.json();

            // console.log(data.data);

            set({ chats: data.data });
        } catch (error) {
            console.log('Error fetching messages:', error);
        } finally {
            set({ chatLoading: false });
        }
    },

    setSelectedChat: (chat) => set({ selectedChat: chat }),

    updateLatestMessage: (chatId, message, senderId, createdAt) =>
        set((state) => {
            console.log('zustand updateLatestMessage', chatId, message, senderId, createdAt);

            const updatedChats = state.chats.map((chat) => {
                if (chat._id === chatId) {
                    console.log('Matched chat', chat);

                    return {
                        ...chat,
                        latestMessage: {
                            ...chat.latestMessage,
                            content: message,
                            createdAt: createdAt instanceof Date ? createdAt.toISOString() : createdAt,
                            sender: {
                                ...chat.latestMessage.sender,
                                _id: senderId,
                            },
                        },
                    };
                }
                return chat;
            });

            return { chats: updatedChats };
        }),


    setOnlineUsers: (userIds) => set({ onlineUsers: new Set(userIds) }),

    setUserOnline: (userId) =>
        set((state) => ({
            onlineUsers: { ...state.onlineUsers, [userId]: true },
        })),

    setUserOffline: (userId) =>
        set((state) => ({
            onlineUsers: { ...state.onlineUsers, [userId]: false },
        })),
}));