import { StyleSheet, Text, View, TouchableOpacity, Animated } from 'react-native';
import { useState, useEffect } from 'react';
import { COLORS } from '../utils/appConfig';
import { useRoute, useNavigation } from '@react-navigation/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import Entypo from '@react-native-vector-icons/entypo';
import FontAwesome from '@react-native-vector-icons/fontawesome';

const BottomTab = () => {
    const [activeTab, setActiveTab] = useState('ChatList');

    const route = useRoute();

    const navigation = useNavigation();

    const scaleValue = new Animated.Value(1);

    useEffect(() => {
        const routeName = route.name;
        if (routeName === 'ChatList') {
            setActiveTab('ChatList');
        } else if (['ChatList', 'SocialFeed', 'UnderMaintenance', 'UserProfile', 'Test2'].includes(routeName)) {
            setActiveTab(routeName);
        }
    }, [route.name]);

    useEffect(() => {
        const unsubscribe = navigation.addListener('state', (e) => {
            const routeName = e.data.state.routes[e.data.state.index].name;
            if (routeName === 'ChatList') {
                setActiveTab('ChatList');
            } else if (['ChatList', 'SocialFeed', 'UnderMaintenance', 'UserProfile', 'Test2'].includes(routeName)) {
                setActiveTab(routeName);
            }
        });

        return unsubscribe;
    }, [navigation]);

    const handlePress = (tabName) => {
        setActiveTab(tabName);
        Animated.sequence([
            Animated.timing(scaleValue, {
                toValue: 0.8,
                duration: 50,
                useNativeDriver: true,
            }),
            Animated.timing(scaleValue, {
                toValue: 1,
                duration: 100,
                useNativeDriver: true,
            }),
        ]).start();

        switch (tabName) {
            case 'UnderMaintenance':
                navigation.replace('UnderMaintenance');
                break;
            case 'SocialFeed':
                navigation.replace('SocialFeed');
                break;
            case 'ChatList':
                navigation.replace('ChatList');
                break;
            case 'UserProfile':
                navigation.replace('UserProfile');
                break;
            case 'Test2':
                navigation.replace('Test2');
                break;
            default:
                break;
        }
    };

    const TabButton = ({ name, iconName, label, iconType = 'ion' }) => (
        <TouchableOpacity
            style={styles.tabContainer}
            onPress={() => handlePress(name)}
            activeOpacity={0.7}
        >
            <Animated.View style={[
                styles.iconContainer,
                activeTab === name && styles.activeIconContainer,
                { transform: [{ scale: activeTab === name ? scaleValue : 1 }] }
            ]}>
                {
                    iconType == 'ion' ? (
                        <Ionicons
                            name={iconName}
                            size={24}
                            color={activeTab === name ? '#FFF' : '#888'}
                        />
                    ) : iconType == 'entypo' ? (
                        <Entypo
                            name={iconName}
                            size={24}
                            color={activeTab === name ? '#FFF' : '#888'}
                        />
                    ) : (
                        <FontAwesome
                            name={iconName}
                            size={24}
                            color={activeTab === name ? '#FFF' : '#888'}
                        />
                    )
                }
            </Animated.View>
            <Text style={[
                styles.tabText,
                activeTab === name && styles.activeTabText
            ]}>
                {label}
            </Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.innerContainer}>
                <TabButton name="ChatList" iconName="chatbubbles" label="Chats" iconType="ion" />
                <TabButton name="SocialFeed" iconName="compass" label="Social" iconType="ion" />
                <TabButton name="UnderMaintenance" iconName="send" label="Send" iconType="fontAwesome" />
                <TabButton name="UserProfile" iconName="user" label="Profile" iconType="fontAwesome" />
                <TabButton name="Test2" iconName="settings" label="Settings" iconType="ion" />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        height: 70,
        paddingHorizontal: 5,
        paddingTop: 5,
        backgroundColor: '#FFF',
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 5,
    },
    innerContainer: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    tabContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    iconContainer: {
        padding: 6,
        borderRadius: 20
    },
    activeIconContainer: {
        backgroundColor: COLORS.primary,
        borderRadius: 20,
        paddingVertical: 8,
        paddingHorizontal: 12
    },
    tabText: {
        fontSize: 10,
        color: '#888',
        fontWeight: '500'
    },
    activeTabText: {
        color: COLORS.primary,
        fontWeight: '600'
    },
});

export default BottomTab;