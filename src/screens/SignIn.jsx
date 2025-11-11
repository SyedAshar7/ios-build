import { useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    Image,
    TouchableOpacity,
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    ScrollView
} from 'react-native';
import { COLORS } from '../utils/appConfig';
import { useAuthStore } from '../store/useAuthStore';
import { showMessage } from 'react-native-flash-message';
import { useNavigation } from '@react-navigation/native';
import { signIn } from '../services/auth.services';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import CustomInput from '../components/CustomInput';

const { width, height } = Dimensions.get('window');

const SignIn = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        emailPhone: '',
        password: ''
    });
    const [errors, setErrors] = useState({
        emailPhone: '',
        password: ''
    });

    const navigation = useNavigation();

    const { logInAccount } = useAuthStore();

    const validateForm = () => {
        let valid = true;
        const newErrors = {
            emailPhone: '',
            password: ''
        };

        if (!formData.emailPhone.trim()) {
            newErrors.emailPhone = 'Email Address or Phone Number is required';
            valid = false;
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
            valid = false;
        }

        setErrors(newErrors);
        return valid;
    };

    const handleInputChange = (name, value) => {
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const onSubmit = async () => {
        if (!validateForm()) return;

        const { error } = await signIn(formData.emailPhone, formData.password);

        if (error) {
            showMessage({
                message: "Sign in failed",
                description: error.message == 'Email not confirmed' ? 'Please confirm your email' : error.message,
                type: 'danger',
            });
            return;
        }

        await logInAccount(formData.emailPhone, formData.password);

        showMessage({
            message: 'Sign in successful',
            type: 'success',
        });
    };

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <View style={styles.innerContainer}>
                {/* Logo with Icon */}
                <View style={styles.logoContainer}>
                    <Image
                        source={require('../assets/logo.jpeg')}
                        style={styles.logoImage}
                        resizeMode="contain"
                    />
                </View>

                <Text>{ }</Text>

                {/* Welcome Text with Icon */}
                <View style={styles.welcomeContainer}>
                    <Ionicons name="happy-outline" size={28} color={COLORS.primary} style={styles.welcomeIcon} />
                    <Text style={styles.welcomeText}>Welcome Back!</Text>
                </View>
                <Text style={styles.subText}>Sign in to continue</Text>

                {/* Form */}
                <KeyboardAvoidingView style={styles.formContainer} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}>
                    <CustomInput
                        placeholder="Email Address"
                        icon="mail-outline"
                        onChangeText={(value) => handleInputChange('emailPhone', value)}
                        value={formData.emailPhone}
                        error={errors.emailPhone}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        key={"signInEmailPhone"}
                    />
                    {errors.emailPhone && (
                        <View style={styles.errorContainer}>
                            <Ionicons name="alert-circle-outline" size={16} color="red" />
                            <Text style={styles.errorText}>{errors.emailPhone}</Text>
                        </View>
                    )}

                    <CustomInput
                        placeholder="Password"
                        icon="lock-closed-outline"
                        onChangeText={(value) => handleInputChange('password', value)}
                        value={formData.password}
                        error={errors.password}
                        secureTextEntry={!showPassword}
                        key={"signInPassword"}
                        rightIcon={
                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                <Ionicons
                                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                                    size={20}
                                    color="#777"
                                />
                            </TouchableOpacity>
                        }
                    />
                    {errors.password && (
                        <View style={styles.errorContainer}>
                            <Ionicons name="alert-circle-outline" size={16} color="red" />
                            <Text style={styles.errorText}>{errors.password}</Text>
                        </View>
                    )}

                    {/* Forgot Password with Icon */}
                    {/* <TouchableOpacity
                        style={styles.forgotPassword}
                        onPress={() => navigation.navigate('ForgotPassword')}
                    >
                        <Ionicons name="key-outline" size={16} color={COLORS.primary} />
                        <Text style={styles.forgotPasswordText}> Forgot Password?</Text>
                    </TouchableOpacity> */}

                    {/* Sign In Button with Icon */}
                    <TouchableOpacity
                        style={styles.signInButton}
                        onPress={onSubmit}
                    >
                        <Ionicons name="log-in-outline" size={20} color="#FFFFFF" style={styles.buttonIcon} />
                        <Text style={styles.signInButtonText}>Sign In</Text>
                    </TouchableOpacity>

                    {/* Divider with Icons */}
                    <View style={styles.dividerContainer}>
                        <View style={styles.dividerLine} />
                        <Ionicons name="ellipsis-horizontal" size={20} color="#777" />
                        <View style={styles.dividerLine} />
                    </View>

                    {/* Sign Up Link with Icon */}
                    <View style={styles.signUpContainer}>
                        <Ionicons name="person-add-outline" size={16} color="#777" />
                        <Text style={styles.signUpText}> Don't have an account? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
                            <Text style={styles.signUpLink}>Sign Up</Text>
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF'
    },
    innerContainer: {
        flex: 1
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: height * 0.01
    },
    appName: {
        fontSize: width > 400 ? 24 : 20,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginTop: 10,
    },
    welcomeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    welcomeIcon: {
        marginRight: 10,
    },
    welcomeText: {
        fontSize: width > 400 ? 28 : 24,
        fontWeight: 'bold',
        color: '#000',
    },
    subText: {
        fontSize: width > 400 ? 16 : 14,
        color: '#777',
        textAlign: 'center',
        marginBottom: height * 0.05,
    },
    formContainer: {
        width: '100%',
        flexDirection: 'column',
        gap: 10
    },
    errorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
        marginLeft: 10,
    },
    errorText: {
        color: 'red',
        fontSize: 12,
        marginLeft: 5,
    },
    forgotPassword: {
        flexDirection: 'row',
        alignSelf: 'flex-end',
        alignItems: 'center',
        marginTop: 8,
        marginBottom: height * 0.03,
    },
    forgotPasswordText: {
        color: COLORS.primary,
        fontSize: 14,
    },
    signInButton: {
        flexDirection: 'row',
        backgroundColor: COLORS.primary,
        paddingVertical: 15,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: height * 0.03,
    },
    buttonIcon: {
        marginRight: 10,
    },
    signInButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: height * 0.02,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#E0E0E0',
    },
    signUpContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 'auto',
        marginBottom: height * 0.05,
    },
    signUpText: {
        color: '#777',
    },
    signUpLink: {
        color: COLORS.primary,
        fontWeight: 'bold',
    },
    logoContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: height * 0.03,
    },
    logoImage: {
        width: width * 0.5,
        height: width * 0.5 * 0.8,
        maxWidth: 300,
        maxHeight: 240,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.lightGray,
        borderRadius: 10,
        paddingHorizontal: 15,
        marginBottom: 15,
        backgroundColor: COLORS.white,
    },
    inputError: {
        borderColor: COLORS.error,
    },
    inputIcon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        height: 50,
        color: COLORS.darkText,
        fontSize: 16,
    },
    multilineInput: {
        height: 'auto',
        minHeight: 50,
        textAlignVertical: 'top',
        paddingVertical: 10,
    },
    rightIcon: {
        marginLeft: 10,
    },
});

export default SignIn;