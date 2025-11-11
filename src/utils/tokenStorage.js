import * as Keychain from 'react-native-keychain';

export const saveToken = async (token) => {
    await Keychain.setGenericPassword('accessToken', token);
}

export const getToken = async () => {
    const credentials = await Keychain.getGenericPassword();
    if (credentials) {
        return credentials.password;
    }
    return null;
};

export const clearToken = async () => {
    await Keychain.resetGenericPassword();
};