import { View, TouchableOpacity, Text } from 'react-native'
import React from 'react'
import { useNavigation } from '@react-navigation/native';
import LottieAnimation from '../components/LottieAnimation';

const UnderMaintenance = () => {
    const navigation = useNavigation();
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <LottieAnimation source={require('../assets/under_maintenance.json')} autoPlay loop />
            <TouchableOpacity onPress={() => navigation.replace('ChatList')} style={{ marginTop: 20, backgroundColor: 'blue', padding: 10, borderRadius: 5 }}><Text style={{ color: 'white' }}>Go Back</Text></TouchableOpacity>
        </View>
    );
}

export default UnderMaintenance;