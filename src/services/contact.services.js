import { supabase } from "../Config/supabase";

export const getContacts = async (user) => {
    try {
        const { data } = await supabase.from('contacts').select(`
            id,
            contact_name,
            contact_user:contact_user_id (*)    
        `).eq('user_id', user.id);

        return { success: true, data };
    } catch (error) {
        console.log(error);
        throw error;
    }
}

export const getContact = async (contactId) => {
    try {
        const { data } = await supabase.from('contacts').select(`
            id,
            contact_name,
            contact_user:contact_user_id (
                avatar_url
            )    
        `).eq('id', contactId).single();

        return { success: true, data };
    } catch (error) {
        console.log(error);
        throw error;
    }
}

export const addContact = async (phoneNumber, contactName, user) => {
    try {
        const { data, error } = await supabase.from('profiles').select('id').eq('phone_number', phoneNumber).single();

        if (error !== null) return { success: false, message: "User with this phone number does not exist." };

        const res = await supabase.from('contacts').insert({
            user_id: user.id,
            contact_name: contactName,
            contact_user_id: data.id
        });

        switch (res.status) {
            case 409:
                return { success: false, message: "Contact already exists." };
            case 201:
                return { success: true, message: "Contact added successfully." };
        }
    } catch (error) {
        console.log(error);
        throw error;
    }
}