import { supabase } from "../Config/supabase";

export const signUp = async (email, password) => {
    try {
        const { data, error } = await supabase.auth.signUp({
            email,
            password
        });

        return { data, error };
    } catch (error) {
        return { data: null, error };
    }
};

export const signIn = async (email, password) => {
    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        return { data, error };
    } catch (error) {
        return { data: null, error };
    }
}

export const signOut = async () => {
    try {
        const { error } = await supabase.auth.signOut()

        if (error) {
            console.log('Sign out error:', error.message);
            return { error };
        }

        console.log('User signed out');
    } catch (error) {
        console.log('Sign out error:', error.message);
        return { error };
    }
}

export const getSession = async () => {
    try {
        const { data: { session }, error } = await supabase.auth.getSession()

        if (error) {
            throw new Error(error.message);
        }

        return { session };
    } catch (error) {
        console.log('Get session error:', error.message)
        return { error };
    }
}