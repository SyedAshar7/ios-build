import { useEffect } from 'react';
import { enableScreens } from 'react-native-screens';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './context/AuthContext';
import { useColorScheme } from 'react-native';
import { StatusBar } from 'react-native';
import { useAuthStore } from './store/useAuthStore';
import usePermissions from './hooks/usePermissions';
import RootNavigator from './RootNavigator';
import FlashMessageWrapper from './components/FlashMessageWrapper';
import InternetConnectionChecker from './components/InternetConnectionChecker';
import chatServices from './services/chat.services';

enableScreens(true);

function App() {
  const { checkPermissions } = usePermissions();

  const isDark = useColorScheme() === 'dark';

  const { checkAuth } = useAuthStore();

  useEffect(() => {
    checkPermissions();

    (async () => {
      await checkAuth();
    })();

    chatServices.updateOnlineStatus(true);

    return () => {
      chatServices.updateOnlineStatus(false);
    };
  }, []);


  return (
    <InternetConnectionChecker>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <SafeAreaProvider>
        <AuthProvider>
          <RootNavigator />
        </AuthProvider>
        <FlashMessageWrapper />
      </SafeAreaProvider>
    </InternetConnectionChecker>
  );
}

export default App;