import { useState } from 'react';
import {
    View,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    Text,
    TouchableOpacity,
    ActivityIndicator,
    ScrollView,
    SafeAreaView
} from 'react-native';
import { COLORS } from '../utils/appConfig';
import { showMessage } from 'react-native-flash-message';
import { useRoute } from '@react-navigation/native';
import { resetPassword, sendForgotPasswordEmail } from '../api/users.api';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import LottieAnimation from '../components/LottieAnimation';
import CustomInput from '../components/CustomInput';

const ResetPassword = () => {
    const [code, setCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);

    const navigation = useNavigation();

    const route = useRoute();
    const { email } = route.params;

    const handleResetPassword = async () => {
        if (!code || !newPassword || !confirmPassword) {
            showMessage({
                message: 'Please fill all fields',
                type: 'warning',
            });
            return;
        }

        if (newPassword !== confirmPassword) {
            showMessage({
                message: 'Passwords do not match',
                type: 'danger',
            });
            return;
        }

        if (newPassword.length < 6) {
            showMessage({
                message: 'Password must be at least 6 characters',
                type: 'warning',
            });
            return;
        }

        setLoading(true);
        try {
            await resetPassword(email, newPassword, code);

            showMessage({
                message: 'Password reset successfully!',
                type: 'success',
            });

            setTimeout(() => {
                navigation.replace('SignIn');
            }, 1500);
        } catch (error) {
            showMessage({
                message: error.message || 'Failed to reset password',
                type: 'danger',
            });
        } finally {
            setLoading(false);
        }
    };

    const resendEmail = async () => {
        try {
            await sendForgotPasswordEmail(email);
            showMessage({
                message: 'Email has been resent successfully',
                type: 'success',
            });
        } catch (error) {
            showMessage({
                message: error.message,
                type: 'danger',
            });
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.container}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContainer}
                    keyboardShouldPersistTaps="handled"
                >
                    <LottieAnimation
                        source={require('../assets/ResetPasswordAnimation.json')}
                        style={styles.animation}
                    />
                    <View style={styles.innerContainer}>
                        <View style={{ marginTop: 90 }}>
                            <Text style={styles.title}>Reset Your Password</Text>
                            <Text style={styles.instructions}>
                                Enter the verification code sent to your email and your new password
                            </Text>

                            <View style={styles.inputContainer}>
                                <CustomInput
                                    placeholder="Verification Code"
                                    icon="key-outline"
                                    value={code}
                                    onChangeText={setCode}
                                    keyboardType="number-pad"
                                    autoCapitalize="none"
                                    key={'resetCode'}
                                />

                                <CustomInput
                                    placeholder="New Password"
                                    icon="lock-closed-outline"
                                    value={newPassword}
                                    onChangeText={setNewPassword}
                                    secureTextEntry={!passwordVisible}
                                    key={'resetPassword'}
                                    rightIcon={
                                        <TouchableOpacity onPress={() => setPasswordVisible(!passwordVisible)}>
                                            <Ionicons
                                                name={passwordVisible ? "eye-off-outline" : "eye-outline"}
                                                size={20}
                                                color={COLORS.lightText}
                                            />
                                        </TouchableOpacity>
                                    }
                                />

                                <CustomInput
                                    placeholder="Confirm New Password"
                                    icon="lock-closed-outline"
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    secureTextEntry={!confirmPasswordVisible}
                                    key={'resetConfirmPassword'}
                                    rightIcon={
                                        <TouchableOpacity onPress={() => setConfirmPasswordVisible(!confirmPasswordVisible)}>
                                            <Ionicons
                                                name={confirmPasswordVisible ? "eye-off-outline" : "eye-outline"}
                                                size={20}
                                                color={COLORS.lightText}
                                            />
                                        </TouchableOpacity>
                                    }
                                />
                            </View>

                            <TouchableOpacity
                                style={[styles.button, loading && styles.buttonDisabled]}
                                onPress={handleResetPassword}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={styles.buttonText}>Reset Password</Text>
                                )}
                            </TouchableOpacity>

                            <View style={styles.resendCodeContainer}>
                                <Text style={styles.resendText}>Didn't receive a code?</Text>
                                <TouchableOpacity
                                    onPress={resendEmail}
                                    disabled={loading}
                                >
                                    <Text style={styles.resendButton}>Resend Code</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    scrollContainer: {
        flexGrow: 1,
    },
    innerContainer: {
        padding: 20,
        position: 'relative',
        bottom: 50
    },
    animation: {
        marginBottom: 20,
        alignSelf: 'center',
        width: 200,
        height: 200,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 10,
        textAlign: 'center',
        color: COLORS.primary,
    },
    instructions: {
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 30,
        color: '#555',
        lineHeight: 24,
        paddingHorizontal: 20,
    },
    button: {
        backgroundColor: COLORS.primary,
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10,
    },
    buttonDisabled: {
        backgroundColor: COLORS.primary + '80',
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    resendCodeContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20,
    },
    resendText: {
        fontSize: 14,
        color: '#555',
    },
    resendButton: {
        fontSize: 14,
        color: COLORS.primary,
        fontWeight: 'bold',
        marginLeft: 5,
    },
    inputContainer: {
        flexDirection: 'column',
        gap: 10
    }
});

export default ResetPassword;