import { supabase } from "../Config/supabase";
import { showMessage } from "react-native-flash-message";

export const createUserProfile = async (userId, fullName, phoneNumber, avatar) => {
    try {
        const { error } = await supabase.from('profiles').insert({
            id: userId,
            full_name: fullName,
            phone_number: phoneNumber,
            avatar_url: avatar
        });

        if (error !== null) showMessage({
            message: 'Account Registration',
            description: error.message,
            type: 'danger'
        });
    } catch (error) {
        console.log('Error creating user profile:', error);
    }
}

export const getUserProfileByPhoneNumber = async (phone_number) => {
    try {
        const { data } = await supabase.from('profiles').select().eq('phone_number', phone_number).single();
        return data;
    } catch (error) {
        console.log('Error getting user profile:', error);
    }
}