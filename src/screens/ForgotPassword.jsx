import { useState } from 'react';
import {
    View,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    Text,
    TouchableOpacity,
    ActivityIndicator
} from 'react-native';
import { showMessage } from 'react-native-flash-message';
import { sendForgotPasswordEmail } from '../api/users.api';
import { COLORS } from '../utils/appConfig';
import { useNavigation } from '@react-navigation/native';
import LottieAnimation from '../components/LottieAnimation';
import CustomInput from '../components/CustomInput';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);

    const navigation = useNavigation();

    const handleResetPassword = async () => {
        if (!email) {
            showMessage({
                message: 'Please enter your email address',
                type: 'warning',
            });
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            showMessage({
                message: 'Please enter a valid email address',
                type: 'warning',
            });
            return;
        }

        setLoading(true);
        try {
            await sendForgotPasswordEmail(email);

            showMessage({
                message: 'Email sent successfully',
                type: 'success',
            });

            setTimeout(() => {
                navigation.navigate('ResetPassword', { email: email });
            }, 1500);
        } catch (error) {
            showMessage({
                message: error.message,
                type: 'danger',
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <LottieAnimation
                source={require('../assets/ForgotPasswordAnimation.json')}
                style={styles.animation}
            />
            <View style={styles.innerContainer}>
                <>

                    <Text style={styles.title}>Forgot Password?</Text>
                    <Text style={styles.instructions}>
                        Enter your email address and we'll send you a link to reset your password.
                    </Text>

                    <CustomInput
                        placeholder="Email Address"
                        icon="mail-outline"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoComplete="email"

                    />

                    <TouchableOpacity
                        style={[styles.button, loading && styles.buttonDisabled]}
                        onPress={handleResetPassword}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.buttonText}>Send Reset Link</Text>
                        )}
                    </TouchableOpacity>

                    <View style={styles.signInContainer}>
                        <Text style={styles.signInText}>Remember your password?</Text>
                        <TouchableOpacity
                            disabled={loading}
                            onPress={() => navigation.replace('SignIn')}
                        >
                            <Text style={styles.signInLink}>Sign In</Text>
                        </TouchableOpacity>
                    </View>
                </>
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff'
    },
    animation: {
        alignSelf: 'center'
    },
    innerContainer: {
        flex: 1,
        padding: 20,
        position: 'relative',
        bottom: 50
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
        backgroundColor: COLORS.primary + '80', // Add opacity to disabled state
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    signInContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20,
    },
    signInText: {
        fontSize: 14,
        color: '#555',
    },
    signInLink: {
        fontSize: 14,
        color: COLORS.primary,
        fontWeight: 'bold',
        marginLeft: 5,
    },
});

export default ForgotPassword;