import { create } from "zustand";
import { BASE_URL } from "../utils/appConfig";
import { getToken } from "../utils/tokenStorage";
import { handleResponse } from "../utils/handleResponse";
import { getSocket } from "../services/socket";
import { getConversations } from "../api/messages.api";

const messageUrl = `${BASE_URL}/messages`;

export const useMessageStore = create((set) => ({
    messages: [],
    messageLoading: false,

    fetchMessages: async (chatId) => {
        set({ messageLoading: true });
        try {
            const token = await getToken();

            const response = await fetch(`${messageUrl}/${chatId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to fetch messages');
            }

            const data = await response.json();

            console.log('messages', data.data);

            set({ messages: data.data });
        } catch (error) {
            console.log('Error fetching messages:', error);
        } finally {
            set({ messageLoading: false });
        }
    },

    addMessage: (msg) => {
        set((state) => ({
            messages: [...state.messages, msg],
        }));
    },

    sendMessage: async (data) => {
        try {
            const token = await getToken();
            const response = await fetch(`${messageUrl}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to send message');
            }

            // const message = await response.json();

            // set((state) => ({
            //     messages: [...state.messages, message.data],
            // }));

            // return message.data;
        } catch (error) {
            console.log('Error while sending message:', error);
            throw error;
        }
    },
}));