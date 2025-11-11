import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import ReusableModal from './ReusableModal'; // Import your reusable modal
import { COLORS } from '../utils/appConfig';

const LanguageSelector = () => {
    const [isLanguageModalVisible, setIsLanguageModalVisible] = useState(false);
    const [selectedLanguage, setSelectedLanguage] = useState('English');

    const languages = [
        { label: 'English', value: 'en' },
        { label: 'Spanish', value: 'es' },
        { label: 'French', value: 'fr' },
        { label: 'German', value: 'de' },
    ];

    return (
        <>
            {/* Language Button */}
            <TouchableOpacity
                style={styles.languageButton}
                onPress={() => setIsLanguageModalVisible(true)}
            >
                <Icon name="globe-outline" size={24} color={COLORS.primary} />
                <Text style={styles.languageText}>{selectedLanguage}</Text>
            </TouchableOpacity>

            {/* Language Selection Modal */}
            <ReusableModal
                isVisible={isLanguageModalVisible}
                onClose={() => setIsLanguageModalVisible(false)}
                modalTitle="Select Language"
                triggerComponent={null} // We're triggering manually
            >
                {languages.map((language) => (
                    <TouchableOpacity
                        key={language.value}
                        style={styles.languageOption}
                        onPress={() => {
                            setSelectedLanguage(language.label);
                            setIsLanguageModalVisible(false);
                        }}
                    >
                        <Text style={[
                            styles.languageOptionText,
                            selectedLanguage === language.label && styles.selectedLanguage
                        ]}>
                            {language.label}
                        </Text>
                        {selectedLanguage === language.label && (
                            <Icon name="checkmark" size={20} color={COLORS.primary} />
                        )}
                    </TouchableOpacity>
                ))}
            </ReusableModal>
        </>
    );
};

const styles = StyleSheet.create({
    languageButton: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 8,
        position: 'absolute',
        top: 10,
        right: 20,
        zIndex: 1,
    },
    languageText: {
        marginLeft: 8,
        color: COLORS.primary,
        fontSize: 16,
    },
    languageOption: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    languageOptionText: {
        fontSize: 16,
        color: COLORS.text,
    },
    selectedLanguage: {
        color: COLORS.primary,
        fontWeight: 'bold',
    },
});

export default LanguageSelector;