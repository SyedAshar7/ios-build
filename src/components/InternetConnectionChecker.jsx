import { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    Dimensions
} from 'react-native';
import LottieAnimation from './LottieAnimation';
import NetInfo from '@react-native-community/netinfo';

const InternetConnectionChecker = ({ children }) => {
    const [isConnected, setIsConnected] = useState(true);
    const [isLoading, setIsLoading] = useState(false);

    const checkConnection = () => {
        setIsLoading(true);
        NetInfo.fetch().then((state) => {
            setIsConnected(state.isConnected);
            setIsLoading(false);
        });
    };

    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener((state) => {
            setIsConnected(state.isConnected);
        });

        checkConnection();

        const retryTimer = setInterval(() => {
            if (!isConnected) checkConnection();
        }, 5000);

        return () => {
            unsubscribe();
            clearInterval(retryTimer);
        };
    }, [isConnected]);

    return (
        <View style={styles.container}>
            {children}

            {!isConnected && (
                <View style={styles.offlineOverlay}>
                    <View style={styles.offlineContainer}>
                        <LottieAnimation
                            source={require('../assets/NoInternetAnimation.json')}
                            style={styles.animation}
                        />
                        <Text style={styles.offlineText}>No Internet Connection</Text>
                        <Text style={styles.offlineSubText}>
                            Please check your network and try again.
                        </Text>
                        <TouchableOpacity
                            style={styles.retryButton}
                            onPress={checkConnection}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="#FFF" />
                            ) : (
                                <Text style={styles.retryButtonText}>Retry</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    offlineOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 999,
    },
    offlineContainer: {
        backgroundColor: '#FFF',
        borderRadius: 12,
        padding: 20,
        alignItems: 'center',
        justifyContent: 'center',
        width: Dimensions.get('window').width * 0.8,
    },
    offlineText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
        textAlign: 'center',
    },
    offlineSubText: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginBottom: 20,
    },
    retryButton: {
        backgroundColor: '#007AFF',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
    },
    retryButtonText: {
        color: '#FFF',
        fontWeight: 'bold',
    },
    animation: {
        marginBottom: 20,
        alignSelf: 'center',
        width: 150,
        height: 150,
    }
});

export default InternetConnectionChecker;