import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import usePermissions from '../hooks/usePermissions';

const PermissionRequest = ({ onPermissionsGranted }) => {
    const {
        requestCameraPermission,
        requestMicrophonePermission,
        showPermissionDeniedAlert,
        RESULTS
    } = usePermissions();

    const handleRequestPermissions = async () => {
        try {
            const cameraResult = await requestCameraPermission();
            const microphoneResult = await requestMicrophonePermission();

            if (cameraResult === RESULTS.GRANTED &&
                microphoneResult === RESULTS.GRANTED) {
                onPermissionsGranted();
            } else {
                showPermissionDeniedAlert('camera, and microphone');
            }
        } catch (error) {
            console.log('Error requesting permissions:', error);
        }
    };

    return (
        <View style={styles.container}>
            <Ionicons name="camera" size={64} color="#007AFF" style={styles.icon} />
            <Text style={styles.title}>Camera Access Required</Text>
            <Text style={styles.description}>
                To take photos and record videos, we need access to your camera, microphone, and photo library.
            </Text>
            <TouchableOpacity
                style={styles.button}
                onPress={handleRequestPermissions}
            >
                <Text style={styles.buttonText}>Grant Permissions</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#fff',
    },
    icon: {
        marginBottom: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 16,
        textAlign: 'center',
    },
    description: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 30,
        lineHeight: 24,
    },
    button: {
        backgroundColor: '#007AFF',
        paddingHorizontal: 30,
        paddingVertical: 15,
        borderRadius: 10,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default PermissionRequest;