import { create } from "zustand";
import { validateAuthToken, login, logout } from "../api/users.api";

export const useAuthStore = create((set) => ({
    authUser: null,
    isCheckingAuth: true,

    checkAuth: async () => {
        try {
            const response = await validateAuthToken();;
            set({ authUser: response });
            return response;
        } catch (error) {
            set({ authUser: null });
            return null;
        } finally {
            set({ isCheckingAuth: false });
        }
    },

    logoutAccount: async () => {
        try {
            await logout();
            set({ authUser: null });
        } catch (error) {
            console.log('Error while logging out:', error);
        }
    },

    logInAccount: async (emailPhone, password) => {
        try {
            const response = await login(emailPhone, password);
            set({ authUser: response.user });
        } catch (error) {
            console.log('Error while logging in:', error);
            throw error;
        } finally {
            set({ isSigingIn: false });
        }
    }
}));