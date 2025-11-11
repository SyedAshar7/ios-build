import { Text, View, TouchableOpacity } from 'react-native'
import { useAuthStore } from '../store/useAuthStore';
import { signOut } from '../services/auth.services';

const Test2 = () => {
    const { logoutAccount } = useAuthStore();
    const handleLogout = async () => {
        try {
            await logoutAccount();
            await signOut();
        } catch (error) {
            console.log('Error while logging out:', error);
        }
    }
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', gap: 20 }}>
                <TouchableOpacity onPress={handleLogout}>
                    <Text style={{ color: 'red', fontSize: 20 }}>Logout</Text>
                </TouchableOpacity>
            </View>
        </View>
    )
}

export default Test2;