import { StyleSheet, Text, View, Dimensions, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, Image } from 'react-native';
import { useState } from 'react';
import { COLORS } from '../utils/appConfig';
import { showMessage } from 'react-native-flash-message';
import { useNavigation } from '@react-navigation/native';
import { launchImageLibrary } from 'react-native-image-picker';
import { uploadImageToCloudinary } from '../utils/cloudinary';
import { signUp } from '../services/auth.services';
import { createUserProfile } from '../services/profile.services';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import StepIndicatorWrapper from '../components/StepIndicatorWrapper';
import CustomInput from '../components/CustomInput';
import Button from '../components/Button';
import LottieAnimation from '../components/LottieAnimation';

import { createUser } from '../api/users.api';

const { width } = Dimensions.get('window');
const scale = (size) => (width / 375) * size;
const isTablet = width >= 600;

const labels = ['Personal Info', 'Password Setup', 'Completed'];

const SignUp = () => {
    const [currentStep, setCurrentStep] = useState(0);
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [image, setImage] = useState(null);
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: '',
        avatar: null
    });

    const navigation = useNavigation();

    const validateStep = (step) => {
        const newErrors = {};

        if (step === 0) {
            if (!formData.email) {
                newErrors.email = 'Email is required';
            } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formData.email)) {
                newErrors.email = 'Invalid email address';
            }

            if (formData.fullName == '') newErrors.fullName = 'Full name is required';
            if (formData.phone == '') newErrors.phone = 'Phone number is required';
            if (!formData.phone.includes('+')) newErrors.phone = 'Phone number must have country code starting with +';
            //if (!formData.phone.includes('-')) newErrors.phone = 'Phone number must have hyphen "-" after country code';
        }

        if (step == 1) {
            if (!formData.password) {
                newErrors.password = 'Password is required';
            } else if (formData.password.length < 6) {
                newErrors.password = 'Password must be at least 6 characters';
            } else if (!/[!@#$%^&*()]/.test(formData.password)) {
                newErrors.password = 'Password must contain at least one special character';
            } else if (!/[A-Z]/.test(formData.password)) {
                newErrors.password = 'Password must contain at least one uppercase letter';
            } else if (!/[a-z]/.test(formData.password)) {
                newErrors.password = 'Password must contain at least one lowercase letter';
            }

            if (!formData.confirmPassword) {
                newErrors.confirmPassword = 'Confirm Password is required';
            } else if (formData.confirmPassword !== formData.password) {
                newErrors.confirmPassword = 'Passwords do not match';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (name, value) => {
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: null
            }));
        }
    };

    const handleAccountCreate = async () => {
        if (Object.keys(errors).length > 0) return;
        setIsLoading(true);
        try {
            const avatar = image ? await uploadImageToCloudinary(image) : null;

            const { data } = await signUp(formData.email, formData.password);

            await createUserProfile(data.user.id, formData.fullName, formData.phone, avatar);

            await createUser({
                fullName: formData.fullName,
                email: formData.email,
                phone: formData.phone,
                password: formData.password,
                avatar: avatar
            });

            return true;
        } catch (error) {
            showMessage({
                message: 'Account Registration',
                description: error.message,
                type: 'danger'
            });
            setCurrentStep(0);
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    const onStepPress = (step) => {
        if (step < currentStep && !(currentStep === 2 && step === 2)) {
            setCurrentStep(step);
        }
    };

    const handleContinue = async () => {
        if (!validateStep(currentStep)) return;
        if (currentStep === 2) {
            navigation.replace('SignIn');
            return;
        }
        if (currentStep < labels.length - 1) {
            if (currentStep === 1) {
                const accountCreated = await handleAccountCreate();
                if (!accountCreated) return;
            }
            setCurrentStep(currentStep + 1);
        } else {
            onSubmit();
        }
    };

    const handleBack = () => {
        if (currentStep > 0) {
            if (currentStep === 2) {
                setCurrentStep(1);
            } else {
                setCurrentStep(currentStep - 1);
            }
        } else {
            navigation.goBack();
        }
    };

    const pickImage = async () => {
        try {
            const result = await launchImageLibrary({
                mediaType: 'photo',
                quality: 0.7,
                maxWidth: 500,
                maxHeight: 500,
            });

            if (!result.didCancel && result.assets && result.assets[0].uri) {
                setFormData({ ...formData, avatar: result.assets[0].uri });
                setImage(result.assets[0]);
            }
        } catch (error) {
            console.log('Image picker error:', error);
        }
    };

    const renderStepContent = () => {
        switch (currentStep) {
            case 0:
                return (
                    <>
                        <Text style={styles.h1}>Personal Info</Text>

                        <View style={styles.inputContainer}>

                            <View style={styles.imageUploadContainer}>
                                <TouchableOpacity onPress={pickImage}>
                                    {formData.avatar ? (
                                        <Image
                                            source={{ uri: formData.avatar }}
                                            style={styles.profileImage}
                                        />
                                    ) : (
                                        <Image source={require('../assets/default_avatar.jpg')} style={styles.profileImage} />
                                    )}
                                </TouchableOpacity>
                            </View>

                            <CustomInput key={"fullName"} placeholder="Full name" icon={"person-outline"} value={formData.fullName} onChangeText={text => handleChange('fullName', text)} error={errors.fullName} />
                            {errors.fullName && <Text style={styles.errorText}>{errors.fullName}</Text>}

                            <CustomInput key={"email"} placeholder="Email Address" icon={"mail-outline"} value={formData.email} onChangeText={text => handleChange('email', text)} error={errors.email} keyboardType={'email-address'} />
                            {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

                            <CustomInput key={"phone"} placeholder="Phone Number" icon={"call-outline"} value={formData.phone} onChangeText={text => handleChange('phone', text)} error={errors.phone} />
                            {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}

                        </View>

                        <Button label="Next" onPress={handleContinue} />

                        <View style={styles.signUpContainer}>
                            <Ionicons name="person-add-outline" size={16} color="#777" />
                            <Text style={styles.signUpText}> Already have an account? </Text>
                            <TouchableOpacity onPress={() => navigation.replace('SignIn')}>
                                <Text style={styles.signUpLink}>Sign In</Text>
                            </TouchableOpacity>
                        </View>
                    </>
                );
            case 1:
                return (
                    <View>
                        <Text style={styles.h1}>Set Your Password</Text>

                        <View style={styles.inputContainer}>
                            <CustomInput
                                placeholder="Password"
                                icon={"lock-closed-outline"}
                                value={formData.password}
                                onChangeText={text => handleChange('password', text)}
                                error={errors.password}
                                secureTextEntry={!showPassword}
                                key={"password"}
                                rightIcon={
                                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                        <Ionicons
                                            name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                                            size={scale(20)}
                                            color={COLORS.lightText}
                                        />
                                    </TouchableOpacity>
                                }
                            />
                            {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}

                            <CustomInput
                                placeholder="Confirm Password"
                                icon="lock-closed-outline"
                                value={formData.confirmPassword}
                                key={"confirmPassword"}
                                onChangeText={(value) => handleChange('confirmPassword', value)}
                                error={(formData.password !== formData.confirmPassword) && formData.confirmPassword !== ''}
                                secureTextEntry={!showConfirmPassword}
                                rightIcon={
                                    <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                                        <Ionicons
                                            name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                                            size={scale(20)}
                                            color={COLORS.lightText}
                                        />
                                    </TouchableOpacity>
                                }
                            />
                            {errors.confirmPassword && <Text style={styles.errorText}>{errors.confirmPassword}</Text>}
                        </View>

                        <View style={styles.passwordTips}>
                            <Text style={styles.tipsTitle}>Password Tips:</Text>
                            <View style={styles.tipItem}>
                                {
                                    formData.password.length >= 6
                                        ? <Ionicons name="checkmark-circle" size={scale(16)} color={COLORS.success} />
                                        : <Ionicons name="close-circle" size={scale(16)} color={COLORS.error} />
                                }
                                <Text style={styles.tipText}>At least 6 characters</Text>
                            </View>
                            <View style={styles.tipItem}>
                                {
                                    (formData.password.match('[a-z]') && formData.password.match('[A-Z]'))
                                        ? <Ionicons name="checkmark-circle" size={scale(16)} color={COLORS.success} />
                                        : <Ionicons name="close-circle" size={scale(16)} color={COLORS.error} />
                                }
                                <Text style={styles.tipText}>At least one uppercase and lowercase character</Text>
                            </View>
                            <View style={styles.tipItem}>
                                {
                                    formData.password.match('[!@#$%^&*()]')
                                        ? <Ionicons name="checkmark-circle" size={scale(16)} color={COLORS.success} />
                                        : <Ionicons name="close-circle" size={scale(16)} color={COLORS.error} />
                                }
                                <Text style={styles.tipText}>At least one special character</Text>
                            </View>
                        </View>

                        <Button label="Create Account" onPress={handleContinue} isLoading={isLoading} disabled={isLoading} />
                    </View>
                );
            case 2:
                return (
                    <View>
                        <LottieAnimation
                            source={require('../assets/AcoountCreatedAnimation.json')}
                            style={styles.animation}
                        />

                        <Button label="Go To Sign In" onPress={handleContinue} />
                    </View>
                );
            default:
                return null;
        }
    }

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
        >
            <ScrollView
                contentContainerStyle={{ flexGrow: 1 }}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={{ flex: 1 }}>
                    {/* Header */}
                    <View style={styles.header}>
                        <TouchableOpacity onPress={handleBack}>
                            <Ionicons name="arrow-back" size={24} />
                        </TouchableOpacity>
                        <View style={styles.headerCenter}>
                            <Text style={styles.headerTitle}>Create Account</Text>
                        </View>
                        <View style={{ width: 24 }} />
                    </View>

                    {/* Step Indicator */}
                    <StepIndicatorWrapper
                        currentStep={currentStep}
                        labels={labels}
                        onStepPress={onStepPress}
                    />

                    {/* Dynamic Form Content */}
                    {renderStepContent()}
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    animation: {
        marginBottom: 20,
        alignSelf: 'center'
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 10,
        marginBottom: 40,
        padding: 5
    },
    headerCenter: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.darkText
    },
    h1: {
        fontSize: 34,
        fontWeight: 'bold',
        color: COLORS.darkText,
        marginBottom: scale(40)
    },
    inputContainer: {
        marginBottom: scale(20),
        flexDirection: 'column',
        gap: scale(12)
    },
    errorText: {
        color: COLORS.error,
        fontSize: 12,
        marginLeft: 5,
        marginBottom: 10
    },
    passwordTips: {
        backgroundColor: COLORS.white,
        borderRadius: scale(10),
        padding: scale(15),
        borderWidth: 1,
        borderColor: COLORS.border,
        marginBottom: scale(20)
    },
    tipsTitle: {
        fontSize: scale(14),
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: scale(10),
    },
    tipItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: scale(5),
    },
    tipText: {
        color: COLORS.lightText,
        fontSize: scale(11),
        marginLeft: scale(8),
    },
    resendContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: scale(10),
        marginBottom: scale(25),
    },
    resendText: {
        color: COLORS.lightText,
        fontSize: scale(14),
    },
    resendLink: {
        color: COLORS.primary,
        fontSize: scale(14),
        fontWeight: '600',
        marginLeft: scale(5),
    },
    verificationText: {
        fontSize: scale(14),
        color: COLORS.lightText,
        marginBottom: scale(30),
        textAlign: 'center',
    },
    signUpContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 30
    },
    signUpText: {
        color: '#777',
    },
    signUpLink: {
        color: COLORS.primary,
        fontWeight: 'bold',
    },


    imageUploadContainer: {
        alignItems: 'center',
        marginBottom: isTablet ? 28 : 20,
    },
    profileImage: {
        width: isTablet ? 150 : 120,
        height: isTablet ? 150 : 120,
        borderRadius: isTablet ? 75 : 60,
        borderWidth: 2,
        borderColor: COLORS.primary,
    },
    profileImagePlaceholder: {
        width: isTablet ? 150 : 120,
        height: isTablet ? 150 : 120,
        borderRadius: isTablet ? 75 : 60,
        borderWidth: 2,
        borderColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f0f0f0',
    },
    imageUploadText: {
        marginTop: isTablet ? 12 : 8,
        color: COLORS.primary,
        fontSize: isTablet ? 16 : 14,
    },
});

export default SignUp;