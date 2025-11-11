import { View, StyleSheet, Dimensions } from 'react-native';
import LottieView from 'lottie-react-native';

const LottieAnimation = ({
    source,
    autoPlay = true,
    loop = true,
    speed = 1,
    style,
}) => {
    return (
        <View style={[styles.container, style]}>
            <LottieView
                source={source}
                autoPlay={autoPlay}
                loop={loop}
                speed={speed}
                style={styles.animation}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    animation: {
        width: Dimensions.get('window').width * 0.8,
        height: Dimensions.get('window').width * 0.8,
    },
});

export default LottieAnimation;