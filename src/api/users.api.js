import { handleResponse } from "../utils/handleResponse.js";
import { saveToken, getToken, clearToken } from "../utils/tokenStorage.js";
import { BASE_URL } from "../utils/appConfig.js";

const usersUrl = `${BASE_URL}/users`;

export const createUser = async (user) => {
    try {
        const response = await fetch(`${usersUrl}/create-user`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(user),
        })

        return handleResponse(response);
    } catch (error) {
        console.log('Error while creating a user:', error);
        throw error;
    }
}

export const login = async (emailPhone, password) => {
    try {
        const response = await fetch(`${usersUrl}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ emailPhone, password }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Login failed');
        }

        const data = await response.json();

        await saveToken(data.data.accessToken);

        return data.data;
    } catch (error) {
        console.log('Error while logging in:', error);
        throw error;
    }
}

export const logout = async () => {
    try {
        await clearToken();
    } catch (error) {
        console.log('Error while logging out:', error);
        throw error;
    }
}

export const verifyOtp = async (otp, email) => {
    try {
        const response = await fetch(`${usersUrl}/verify-otp`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ otp, email }),
        });
        return handleResponse(response);
    } catch (error) {
        console.log('Error while verifying OTP:', error);
        throw error;
    }
}

export const resendOtp = async (email) => {
    try {
        const response = await fetch(`${usersUrl}/resend-otp`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email }),
        });
        return handleResponse(response);
    } catch (error) {
        console.log('Error while resending OTP:', error);
        throw error;
    }
}

export const validateAuthToken = async () => {
    try {
        const token = await getToken();
        const response = await fetch(`${usersUrl}/me`, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        return handleResponse(response);
    } catch (error) {
        throw error;
    }
}

export const sendForgotPasswordEmail = async (email) => {
    try {
        const response = await fetch(`${usersUrl}/forgot-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email }),
        });
        return handleResponse(response);
    } catch (error) {
        console.log('Error while sending forgot password email:', error);
        throw error;
    }
}

export const resetPassword = async (email, password, resetPasswordVerificationCode) => {
    try {
        const response = await fetch(`${usersUrl}/reset-password/${email}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password, resetPasswordVerificationCode })
        });
        return handleResponse(response);
    } catch (error) {
        console.log('Error while sending forgot password email:', error);
        throw error;
    }
}