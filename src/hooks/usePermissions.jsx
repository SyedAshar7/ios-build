import { useState, useEffect } from 'react';
import { Platform, Alert, Linking } from 'react-native';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';

const usePermissions = () => {
    const [cameraPermission, setCameraPermission] = useState(null);
    const [microphonePermission, setMicrophonePermission] = useState(null);

    // Platform-specific permission constants
    const CAMERA_PERMISSION = Platform.select({
        android: PERMISSIONS.ANDROID.CAMERA,
        ios: PERMISSIONS.IOS.CAMERA,
    });

    const MICROPHONE_PERMISSION = Platform.select({
        android: PERMISSIONS.ANDROID.RECORD_AUDIO,
        ios: PERMISSIONS.IOS.MICROPHONE,
    });

    const checkPermissions = async () => {
        try {
            const cameraStatus = await check(CAMERA_PERMISSION);
            const microphoneStatus = await check(MICROPHONE_PERMISSION);

            setCameraPermission(cameraStatus);
            setMicrophonePermission(microphoneStatus);

            return {
                camera: cameraStatus,
                microphone: microphoneStatus
            };
        } catch (error) {
            console.log('Error checking permissions:', error);
            return null;
        }
    };

    const requestCameraPermission = async () => {
        try {
            const result = await request(CAMERA_PERMISSION);
            setCameraPermission(result);
            return result;
        } catch (error) {
            console.log('Error requesting camera permission:', error);
            return RESULTS.DENIED;
        }
    };

    const requestMicrophonePermission = async () => {
        try {
            const result = await request(MICROPHONE_PERMISSION);
            setMicrophonePermission(result);
            return result;
        } catch (error) {
            console.log('Error requesting microphone permission:', error);
            return RESULTS.DENIED;
        }
    };

    const showPermissionDeniedAlert = (permissionName) => {
        Alert.alert(
            'Permission Required',
            `Please grant ${permissionName} permission in your device settings to use this feature.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Open Settings',
                    onPress: () => Linking.openSettings()
                }
            ]
        );
    };

    const hasAllPermissions = () => {
        return cameraPermission === RESULTS.GRANTED && microphonePermission === RESULTS.GRANTED
    };

    useEffect(() => {
        checkPermissions();
    }, []);

    return {
        cameraPermission,
        microphonePermission,
        checkPermissions,
        requestCameraPermission,
        requestMicrophonePermission,
        showPermissionDeniedAlert,
        hasAllPermissions,
        RESULTS
    };
};

export default usePermissions;