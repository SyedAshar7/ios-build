import { StyleSheet, Text, View, Image, Dimensions, useColorScheme, StatusBar } from 'react-native';
import { COLORS } from '../utils/appConfig';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Button from '../components/Button';

const { width, height } = Dimensions.get('window');

const Privacy = ({ navigation }) => {
    const isDarkMode = useColorScheme() === 'dark';
    return (
        <>
            <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
            <SafeAreaView style={styles.container}>
                <LinearGradient
                    colors={['#fff', COLORS.gradientLight]}
                    style={styles.gradient}
                >
                    <View style={styles.content}>
                        <View style={styles.textContainer}>
                            <Text style={styles.mainHeading}>Your Privacy, Our Priority</Text>
                            <Text style={styles.subtitle}>
                                We never compromise your data, chat confidently with end-to-end encryption,
                            </Text>
                        </View>

                        <Image
                            source={require('../assets/privacy.png')}
                            style={styles.image}
                            resizeMode="contain"
                        />

                        <View style={styles.buttonContainer}>
                            <Button
                                label="Next"
                                onPress={() => navigation.navigate('Join')}
                                style={styles.button}
                            />
                        </View>
                    </View>
                </LinearGradient>
            </SafeAreaView>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    gradient: {
        flex: 1,
        width: '100%',
    },
    content: {
        flex: 1,
        paddingHorizontal: width * 0.08,
        justifyContent: 'space-evenly',
        alignItems: 'center',
        paddingBottom: height * 0.05,
    },
    textContainer: {
        alignItems: 'center',
        marginTop: height * 0.05,
    },
    mainHeading: {
        fontSize: width * 0.08,
        fontWeight: '700',
        color: COLORS.darkText,
        textAlign: 'center',
        marginBottom: height * 0.02,
        lineHeight: width * 0.09,
    },
    subtitle: {
        fontSize: width * 0.04,
        color: COLORS.darkText,
        textAlign: 'center',
        opacity: 0.7,
        lineHeight: width * 0.06,
        maxWidth: '90%',
    },
    image: {
        width: width * 0.8,
        height: height * 0.4,
        maxWidth: 400,
        maxHeight: 400,
    },
    buttonContainer: {
        width: '100%',
        paddingHorizontal: width * 0.05,
    },
    button: {
        width: '100%',
        borderRadius: 12,
        height: 50,
    },
});

export default Privacy;