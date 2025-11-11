import FlashMessage from 'react-native-flash-message';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function FlashMessageWrapper() {
    const insets = useSafeAreaInsets();
    return <FlashMessage position="top" statusBarHeight={insets.top} />
}