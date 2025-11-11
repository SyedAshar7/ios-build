import React, { useRef, useEffect } from 'react';
import { View, TextInput, StyleSheet, Dimensions } from 'react-native';
import { COLORS } from '../utils/appConfig';

const { width } = Dimensions.get('window');

export const scale = (size) => (width / 375) * size;

const CustomOTPInput = ({ code, setCode, length = 4 }) => {
    const inputRefs = useRef(Array(length).fill().map(() => React.createRef()));

    useEffect(() => {
        if (inputRefs.current[0]?.current) {
            inputRefs.current[0].current.focus();
        }
    }, []);

    const handleChange = (index, value) => {
        const numericValue = value.replace(/[^0-9]/g, '');

        if (numericValue === '' || /^[0-9]$/.test(numericValue)) {
            const newCode = [...code];
            newCode[index] = numericValue;
            setCode(newCode.join(''));

            if (numericValue && index < length - 1) {
                inputRefs.current[index + 1].current.focus();
            }
        }
    };

    const handleKeyPress = (index, key) => {
        if (key === 'Backspace') {
            const newCode = [...code];

            if (newCode[index]) {
                newCode[index] = '';
                setCode(newCode.join(''));
            } else if (index > 0) {
                inputRefs.current[index - 1].current.focus();
            }
        }
    };

    return (
        <View style={styles.otpContainer}>
            {Array(length).fill().map((_, index) => (
                <TextInput
                    key={index}
                    ref={inputRefs.current[index]}
                    style={[styles.otpInput, code[index] && styles.otpInputFilled]}
                    value={code[index] || ''}
                    onChangeText={(value) => handleChange(index, value)}
                    onKeyPress={({ nativeEvent: { key } }) => handleKeyPress(index, key)}
                    keyboardType="numeric"
                    maxLength={1}
                    selectTextOnFocus
                />
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    otpContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '80%',
        alignSelf: 'center',
        marginBottom: scale(20),
    },
    otpInput: {
        width: scale(50),
        height: scale(50),
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: scale(10),
        textAlign: 'center',
        fontSize: scale(20),
        color: COLORS.text,
        backgroundColor: COLORS.white,
    },
    otpInputFilled: {
        borderColor: COLORS.primary,
    },
});

export default CustomOTPInput;