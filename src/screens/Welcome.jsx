import { StyleSheet, Text, View, Image, Dimensions, TouchableOpacity, StatusBar, useColorScheme } from 'react-native';
import { COLORS } from '../utils/appConfig';
import { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { saveLanguage } from '../utils/persistantStorage';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import LinearGradient from 'react-native-linear-gradient';
import Button from '../components/Button';
import ReusableModal from '../components/ReusableModal';

const { width, height } = Dimensions.get('window');

const languages = [
    { label: 'English', value: 'en' },
    { label: 'Spanish', value: 'es' },
    { label: 'French', value: 'fr' },
    { label: 'German', value: 'de' },
    { label: 'Italian', value: 'it' },
    { label: 'Portuguese', value: 'pt' },
    { label: 'Russian', value: 'ru' },
    { label: 'Chinese', value: 'zh' },
    { label: 'Japanese', value: 'ja' },
    { label: 'Korean', value: 'ko' },
    { label: 'Arabic', value: 'ar' },
    { label: 'Hindi', value: 'hi' },
    { label: 'Bengali', value: 'bn' },
    { label: 'Punjabi', value: 'pa' },
    { label: 'Turkish', value: 'tr' },
    { label: 'Dutch', value: 'nl' },
    { label: 'Swedish', value: 'sv' },
    { label: 'Finnish', value: 'fi' },
    { label: 'Danish', value: 'da' },
    { label: 'Norwegian', value: 'no' },
    { label: 'Polish', value: 'pl' },
    { label: 'Ukrainian', value: 'uk' },
    { label: 'Vietnamese', value: 'vi' },
    { label: 'Thai', value: 'th' },
    { label: 'Greek', value: 'el' },
    { label: 'Hebrew', value: 'he' },
    { label: 'Persian', value: 'fa' },
    { label: 'Urdu', value: 'ur' },
    { label: 'Malay', value: 'ms' },
    { label: 'Indonesian', value: 'id' },
    { label: 'Filipino', value: 'tl' },
    { label: 'Swahili', value: 'sw' },
    { label: 'Romanian', value: 'ro' },
    { label: 'Hungarian', value: 'hu' },
    { label: 'Czech', value: 'cs' },
    { label: 'Slovak', value: 'sk' },
    { label: 'Croatian', value: 'hr' },
    { label: 'Serbian', value: 'sr' },
    { label: 'Bulgarian', value: 'bg' },
    { label: 'Lithuanian', value: 'lt' },
    { label: 'Latvian', value: 'lv' },
    { label: 'Estonian', value: 'et' },
    { label: 'Icelandic', value: 'is' },
    { label: 'Albanian', value: 'sq' },
    { label: 'Macedonian', value: 'mk' },
    { label: 'Slovenian', value: 'sl' },
    { label: 'Catalan', value: 'ca' },
    { label: 'Basque', value: 'eu' },
    { label: 'Galician', value: 'gl' },
    { label: 'Georgian', value: 'ka' },
    { label: 'Armenian', value: 'hy' },
    { label: 'Azerbaijani', value: 'az' },
    { label: 'Kazakh', value: 'kk' },
    { label: 'Uzbek', value: 'uz' },
    { label: 'Turkmen', value: 'tk' },
    { label: 'Kyrgyz', value: 'ky' },
    { label: 'Tajik', value: 'tg' },
    { label: 'Mongolian', value: 'mn' },
    { label: 'Tamil', value: 'ta' },
    { label: 'Telugu', value: 'te' },
    { label: 'Kannada', value: 'kn' },
    { label: 'Malayalam', value: 'ml' },
    { label: 'Sinhala', value: 'si' },
    { label: 'Nepali', value: 'ne' },
    { label: 'Marathi', value: 'mr' },
    { label: 'Gujarati', value: 'gu' },
    { label: 'Odia', value: 'or' },
    { label: 'Assamese', value: 'as' },
    { label: 'Maithili', value: 'mai' },
    { label: 'Sanskrit', value: 'sa' },
    { label: 'Burmese', value: 'my' },
    { label: 'Khmer', value: 'km' },
    { label: 'Lao', value: 'lo' },
    { label: 'Tibetan', value: 'bo' },
    { label: 'Uighur', value: 'ug' },
    { label: 'Hausa', value: 'ha' },
    { label: 'Yoruba', value: 'yo' },
    { label: 'Igbo', value: 'ig' },
    { label: 'Zulu', value: 'zu' },
    { label: 'Afrikaans', value: 'af' },
    { label: 'Amharic', value: 'am' },
    { label: 'Somali', value: 'so' },
    { label: 'Fulah', value: 'ff' },
    { label: 'Shona', value: 'sn' },
    { label: 'Xhosa', value: 'xh' }
];

const Welcome = ({ navigation }) => {
    const [isLanguageModalVisible, setIsLanguageModalVisible] = useState(false);
    const [selectedLanguage, setSelectedLanguage] = useState('English');

    const isDarkMode = useColorScheme() === 'dark';

    const renderLanguageItem = ({ item }) => (
        <TouchableOpacity
            style={styles.languageOption}
            onPress={() => {
                setSelectedLanguage(item.label);
                setIsLanguageModalVisible(false);
            }}
        >
            <Text style={[
                styles.languageOptionText,
                selectedLanguage === item.label && styles.selectedLanguage
            ]}>
                {item.label}
            </Text>
            {selectedLanguage === item.label && (
                <Ionicons name="checkmark" size={20} color={COLORS.primary} />
            )}
        </TouchableOpacity>
    );

    useEffect(() => {
        saveLanguage(selectedLanguage);
    }, [selectedLanguage])

    return (
        <>
            <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
            <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
                <LinearGradient
                    colors={['#fff', COLORS.gradientLight]}
                    style={styles.gradient}
                >
                    <TouchableOpacity
                        style={styles.languageButton}
                        onPress={() => setIsLanguageModalVisible(true)}
                    >
                        <Ionicons name="globe-outline" size={24} color={COLORS.primary} />
                        <Text style={styles.languageText}>{selectedLanguage}</Text>
                    </TouchableOpacity>

                    <View style={styles.content}>
                        <View style={styles.textContainer}>
                            <Text style={styles.mainHeading}>Stay Connected, Anywhere</Text>
                            <Text style={styles.subtitle}>
                                Call, chat, and share moments with your loved ones across the globe.
                            </Text>
                        </View>

                        <Image
                            source={require('../assets/welcome.png')}
                            style={styles.image}
                            resizeMode="contain"
                        />

                        <View style={styles.buttonContainer}>
                            <Button
                                label="Get Started"
                                onPress={() => navigation.navigate('Privacy')}
                                style={styles.button}
                            />
                        </View>
                    </View>

                    <ReusableModal
                        isVisible={isLanguageModalVisible}
                        onClose={() => setIsLanguageModalVisible(false)}
                        modalTitle="Select Language"
                        items={languages}
                        renderItem={renderLanguageItem}
                        showSearch={true}
                        searchPlaceholder="Search languages..."
                    />
                </LinearGradient>
            </SafeAreaView>
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    gradient: {
        flex: 1,
        width: '100%',
    },
    languageButton: {
        position: 'absolute',
        top: 10,
        right: 20,
        zIndex: 1,
        padding: 8,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.7)',
        borderRadius: 20,
        paddingHorizontal: 12,
        gap: 4
    },
    languageText: {
        color: COLORS.primary,
        fontSize: 16,
        fontWeight: '500',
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
        maxHeight: 400
    },
    buttonContainer: {
        width: '100%',
        paddingHorizontal: width * 0.05
    },
    button: {
        width: '100%',
        borderRadius: 12,
        height: 50
    },
    languageOption: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border
    },
    languageOptionText: {
        fontSize: 16,
        color: COLORS.text
    },
    selectedLanguage: {
        color: COLORS.primary,
        fontWeight: 'bold'
    },
});

export default Welcome;