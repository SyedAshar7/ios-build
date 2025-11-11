import { StyleSheet, View, Image } from 'react-native';
import { COLORS, LOGO } from '../utils/appConfig';

const Splash = () => {
    return (
        <View style={styles.container}>
            <Image source={LOGO} style={styles.image} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center'
    },
    image: {
        width: 250,
        height: 250
    }
});

export default Splash;