import { handleResponse } from "../utils/handleResponse.js";
import { BASE_URL } from "../utils/appConfig.js";
import { getToken } from "../utils/tokenStorage.js";

const messagesUrl = `${BASE_URL}/messages`;

export const getMessages = async (receiverId) => {
    try {
        const token = await getToken();
        const response = await fetch(`${messagesUrl}/${receiverId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            }
        });
        return handleResponse(response);
    } catch (error) {
        console.log('Error while getting messages:', error);
        throw error;
    }
}

export const sendMessage = async (data) => {
    try {
        const token = await getToken();
        const response = await fetch(`${messagesUrl}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });
        return handleResponse(response);
    } catch (error) {
        console.log('Error while sending message:', error);
        throw error;
    }
}

export const getConversations = async () => {
    try {
        const token = await getToken();
        const response = await fetch(`${messagesUrl}/conversations`, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        return handleResponse(response);
    } catch (error) {
        console.log('Error while getting conversations:', error);
        throw error;
    }
}