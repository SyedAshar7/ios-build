import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import ProfileHeader from './ProfileHeader';
import { SafeAreaView } from 'react-native-safe-area-context';

const Profile = () => {
    return (
        <SafeAreaView style={styles.container}>
            <ProfileHeader />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff'
    }
});

export default Profile;