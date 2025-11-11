import { View, TextInput, StyleSheet, Platform, Dimensions } from 'react-native';
import { useState } from 'react';
import { COLORS } from '../utils/appConfig';
import { Ionicons } from '@react-native-vector-icons/ionicons';

const { width } = Dimensions.get('window');

export const scale = (size) => (width / 375) * size;

const CustomInput = ({
    placeholder,
    icon,
    value,
    onChangeText,
    error,
    secureTextEntry,
    rightIcon,
    keyboardType,
    autoCapitalize,
    multiline,
    numberOfLines
}) => {
    const [isFocused, setIsFocused] = useState(false);

    const borderColor = error
        ? COLORS.error
        : isFocused
            ? COLORS.primary
            : COLORS.border;

    return (
        <View style={[
            styles.inputContainer,
            { borderColor }
        ]}>
            <Ionicons
                name={icon}
                size={scale(20)}
                color={error ? COLORS.error : COLORS.lightText}
                style={styles.inputIcon}
            />
            <TextInput
                style={[styles.input, multiline && styles.multilineInput]}
                placeholder={placeholder}
                placeholderTextColor={COLORS.lightText}
                value={value}
                onChangeText={onChangeText}
                secureTextEntry={secureTextEntry}
                keyboardType={keyboardType}
                autoCapitalize={autoCapitalize || 'none'}
                multiline={multiline}
                numberOfLines={numberOfLines}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
            />
            {rightIcon && (
                <View style={styles.rightIcon}>
                    {rightIcon}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderRadius: scale(10),
        paddingHorizontal: scale(15),
        paddingVertical: Platform.OS === 'ios' ? scale(15) : scale(12),
    },
    inputIcon: {
        marginRight: scale(10)
    },
    input: {
        flex: 1,
        color: COLORS.text,
        fontSize: scale(16),
        paddingVertical: 0
    },
    multilineInput: {
        height: scale(80),
        textAlignVertical: 'top'
    },
    rightIcon: {
        marginLeft: scale(10)
    }
});

export default CustomInput;