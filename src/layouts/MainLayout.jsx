import {
    StatusBar,
    StyleSheet,
    View,
    useColorScheme
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomTab from '../components/BottomTab';

const MainLayout = ({ children }) => {
    const isDarkMode = useColorScheme() === 'dark';
    return (
        <>
            <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
            <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
                <View style={styles.innerContainer}>
                    {children}
                </View>
                <BottomTab />
            </SafeAreaView>
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff'
    },
    innerContainer: {
        flex: 1,
        padding: 12,
        paddingHorizontal: 20
    }
});

export default MainLayout;