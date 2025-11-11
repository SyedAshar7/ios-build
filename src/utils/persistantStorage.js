import * as Keychain from 'react-native-keychain';

export const saveLanguage = async (language) => {
    await Keychain.setGenericPassword('language', language);
}

export const getLanguage = async () => {
    const credentials = await Keychain.getGenericPassword();
    if (credentials) {
        return credentials.password;
    }
    return null;
}

export const clearLanguage = async () => {
    await Keychain.resetGenericPassword();
}