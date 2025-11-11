import { View, StyleSheet, Dimensions } from 'react-native';
import { COLORS } from '../utils/appConfig';
import StepIndicator from 'react-native-step-indicator';

const { width } = Dimensions.get('window');

export const scale = (size) => (width / 375) * size;

const StepIndicatorWrapper = ({ currentStep, labels, onStepPress }) => {
    const customStyles = {
        stepIndicatorSize: scale(30),
        currentStepIndicatorSize: scale(35),
        separatorStrokeWidth: scale(2),
        currentStepStrokeWidth: scale(3),
        stepStrokeCurrentColor: COLORS.primary,
        stepStrokeWidth: scale(2),
        stepStrokeFinishedColor: COLORS.primary,
        stepStrokeUnFinishedColor: COLORS.border,
        separatorFinishedColor: COLORS.primary,
        separatorUnFinishedColor: COLORS.border,
        stepIndicatorFinishedColor: COLORS.primary,
        stepIndicatorUnFinishedColor: COLORS.white,
        stepIndicatorCurrentColor: COLORS.white,
        stepIndicatorLabelFontSize: scale(13),
        currentStepIndicatorLabelFontSize: scale(13),
        stepIndicatorLabelCurrentColor: COLORS.primary,
        stepIndicatorLabelFinishedColor: COLORS.white,
        stepIndicatorLabelUnFinishedColor: COLORS.lightText,
        labelColor: COLORS.lightText,
        labelSize: scale(9),
        currentStepLabelColor: COLORS.primary
    };

    return (
        <View style={styles.container}>
            <StepIndicator
                customStyles={customStyles}
                currentPosition={currentStep}
                labels={labels}
                onPress={onStepPress}
                stepCount={labels.length}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: scale(30)
    }
});

export default StepIndicatorWrapper;