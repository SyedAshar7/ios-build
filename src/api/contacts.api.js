import { handleResponse } from "../utils/handleResponse.js";
import { getToken } from "../utils/tokenStorage.js";
import { BASE_URL } from "../utils/appConfig.js";

const contactsUrl = `${BASE_URL}/chats`;

export const addContact = async (contact) => {
    try {
        const token = await getToken();
        const response = await fetch(`${contactsUrl}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(contact),
        });
        return handleResponse(response);
    } catch (error) {
        console.log('Error while adding contact:', error);
        throw error;
    }
};

export const getContacts = async () => {
    try {
        const token = await getToken();
        const response = await fetch(`${contactsUrl}/no-messages-chats`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            },
        });
        return handleResponse(response);
    } catch (error) {
        console.log('Error while getting contacts:', error);
        throw error;
    }
};