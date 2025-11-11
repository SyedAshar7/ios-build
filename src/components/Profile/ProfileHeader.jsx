import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import React from 'react';

const ProfileHeader = ({ profileImage, profileName }) => {
    return (
        <View style={styles.container}>
            <View style={styles.profileHeader}>
                <TouchableOpacity onPress={() => console.log('Back pressed')}>
                    <Text style={styles.backButton}>←</Text>
                </TouchableOpacity>
                <Text style={styles.profileTitle}>Profile</Text>
            </View>

            <View style={styles.profileInfo}>
                <View style={styles.profileImage}>
                    <Text style={styles.profileInitials}>T C</Text>
                </View>
                <Text style={styles.profileName}>Tom Cruise</Text>
                <Text style={styles.profileHandle}>@tomcruise</Text>
            </View>

            <View style={styles.actions}>
                <TouchableOpacity style={styles.messageButton} onPress={() => console.log('Message pressed')}>
                    <Text style={styles.messageText}>Message</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.followButton} onPress={() => console.log('Follow pressed')}>
                    <Text style={styles.followText}>Follow</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    profileHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        justifyContent: 'space-between',
    },
    backButton: {
        fontSize: 24,
        color: '#000',
    },
    profileTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#000',
    },
    profileInfo: {
        alignItems: 'center',
        marginVertical: 20,
    },
    profileImage: {
        backgroundColor: '#34C759', // Green circle
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
    },
    profileInitials: {
        fontSize: 36,
        color: '#fff',
    },
    profileName: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#000',
    },
    profileHandle: {
        fontSize: 18,
        color: '#888',
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginTop: 20,
    },
    messageButton: {
        backgroundColor: '#E0E0E0',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
    },
    messageText: {
        fontSize: 16,
        color: '#000',
    },
    followButton: {
        backgroundColor: '#34C759', // Green button
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
    },
    followText: {
        fontSize: 16,
        color: '#fff',
    },
});


export default ProfileHeader;