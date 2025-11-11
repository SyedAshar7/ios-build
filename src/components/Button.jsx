import { StyleSheet, Text, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { COLORS } from '../utils/appConfig';

const Button = ({
    label,
    onPress,
    isLoading = false,
    disabled = false,
    buttonStyle,
    textStyle
}) => {
    return (
        <View style={styles.container}>
            <TouchableOpacity
                style={[
                    styles.button,
                    (isLoading || disabled) && styles.disabledButton,
                    buttonStyle
                ]}
                onPress={onPress}
                disabled={isLoading || disabled}
                activeOpacity={0.8}
            >
                {isLoading ? (
                    <ActivityIndicator
                        size="small"
                        color="#fff"
                        style={styles.indicator}
                    />
                ) : (
                    <Text style={[styles.buttonText, textStyle]}>
                        {label}
                    </Text>
                )}
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        width: '100%'
    },
    button: {
        backgroundColor: COLORS.primary,
        paddingVertical: 12,
        paddingHorizontal: 32,
        borderRadius: 8,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        minHeight: 48
    },
    disabledButton: {
        backgroundColor: COLORS.disabled,
        opacity: 0.7
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600'
    },
    indicator: {
        marginRight: 8
    }
});

export default Button;