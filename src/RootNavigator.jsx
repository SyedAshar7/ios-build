import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from './context/AuthContext';

// Auth Screens
import Splash from './screens/Splash';
import Welcome from './screens/Welcome';
import Join from './screens/Join';
import Privacy from './screens/Privacy';
import SignIn from './screens/SignIn';
import SignUp from './screens/SignUp';
import ForgotPassword from './screens/ForgotPassword';
import ResetPassword from './screens/ResetPassword';
import UnderMaintenance from './screens/UnderMaintenance';

// User Screens
import ChatList from './screens/ChatList';
import ChatDetail from './screens/ChatDetail';
import AddGroupOrPrivateChat from './screens/AddGroupOrPrivateChat';
import UserProfile from './screens/UserProfile';
import SocialFeed from './screens/SocialFeed';
import PostUpload from './screens/PostUpload';

// Layout
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';

import Test2 from './screens/Test2';

const Stack = createNativeStackNavigator();

const MainScreenWrapper = ({ children }) => (
    <MainLayout>
        {children}
    </MainLayout>
);

const AuthScreenWrapper = ({ children }) => (
    <AuthLayout>
        {children}
    </AuthLayout>
);

export default function RootNavigator() {
    const { user, loading } = useAuth();

    if (loading) return <Splash />;

    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {
                    (user !== null) ? (
                        <>
                            <Stack.Screen name='ChatList'>
                                {() => (
                                    <MainScreenWrapper>
                                        <ChatList />
                                    </MainScreenWrapper>
                                )}
                            </Stack.Screen>
                            <Stack.Screen name="ChatDetail" component={ChatDetail} />
                            <Stack.Screen name="AddGroupOrPrivateChat" component={AddGroupOrPrivateChat} />
                            <Stack.Screen name="SocialFeed" component={SocialFeed} />
                            <Stack.Screen name='Test2'>
                                {() => (
                                    <MainScreenWrapper>
                                        <Test2 />
                                    </MainScreenWrapper>
                                )}
                            </Stack.Screen>

                            <Stack.Screen name='UserProfile'>
                                {() => (
                                    <MainScreenWrapper>
                                        <UserProfile />
                                    </MainScreenWrapper>
                                )}
                            </Stack.Screen>
                            <Stack.Screen name="PostUpload" component={PostUpload} />
                            <Stack.Screen name="UnderMaintenance" component={UnderMaintenance} />
                        </>
                    ) :
                        <>
                            <Stack.Screen name="Welcome" component={Welcome} />
                            <Stack.Screen name="Privacy" component={Privacy} />
                            <Stack.Screen name="Join" component={Join} />
                            <Stack.Screen name='SignUp'>
                                {() => (
                                    <AuthScreenWrapper>
                                        <SignUp />
                                    </AuthScreenWrapper>
                                )}
                            </Stack.Screen>
                            <Stack.Screen name='SignIn'>
                                {() => (
                                    <AuthScreenWrapper>
                                        <SignIn />
                                    </AuthScreenWrapper>
                                )}
                            </Stack.Screen>
                            <Stack.Screen name='ForgotPassword'>
                                {() => (
                                    <AuthScreenWrapper>
                                        <ForgotPassword />
                                    </AuthScreenWrapper>
                                )}
                            </Stack.Screen>
                            <Stack.Screen name='ResetPassword'>
                                {() => (
                                    <AuthScreenWrapper>
                                        <ResetPassword />
                                    </AuthScreenWrapper>
                                )}
                            </Stack.Screen>
                        </>
                }
            </Stack.Navigator>
        </NavigationContainer>
    );
}