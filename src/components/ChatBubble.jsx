import { StyleSheet, Text, View, Image } from 'react-native';
import { COLORS } from '../utils/appConfig';
import { useAuthStore } from '../store/useAuthStore';
import IonIcon from 'react-native-vector-icons/Ionicons';

const ChatBubble = ({ message, createdAt, receiverAvatar, sender }) => {
    const { authUser } = useAuthStore();
    const formatCustomDate = (givenDate) => {
        const date = new Date(givenDate);

        const options = { hour: 'numeric', minute: '2-digit', hour12: true };

        return date.toLocaleTimeString(undefined, options);
    }
    return (
        <>
            <View style={{ flexDirection: (sender !== authUser._id) ? 'row' : '', justifyContent: (sender !== authUser._id) ? 'flex-start' : 'flex-end' }}>
                {
                    sender !== authUser._id && (
                        (receiverAvatar !== null) ? (
                            <Image source={{ uri: receiverAvatar }} style={styles.profileImage} />
                        ) : (
                            <Image source={require('../assets/default_avatar.jpg')} style={styles.profileImage} />
                        )
                    )
                }
                <View style={[styles.messageContainer, (sender === authUser._id) ? styles.sentMessage : styles.receivedMessage]}>
                    <Text style={styles.messageText}>{message}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', alignContent: 'center', justifyContent: 'flex-end', gap: 5 }}>
                        <Text style={{ fontSize: 12, color: '#888', marginTop: 5, textAlign: 'right' }}>{formatCustomDate(createdAt)}</Text>
                    </View>
                </View>
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    profileImage: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 10,
    },
    messageContainer: {
        maxWidth: '70%',
        padding: 15,
        marginVertical: 5,
    },
    sentMessage: {
        backgroundColor: '#d1f7c4',
        alignSelf: 'flex-end',
        borderBottomStartRadius: 15,
        borderBottomEndRadius: 15,
        borderTopStartRadius: 15,
    },
    receivedMessage: {
        backgroundColor: '#f0f0f0',
        alignSelf: 'flex-start',
        borderBottomStartRadius: 15,
        borderBottomEndRadius: 15,
        borderTopEndRadius: 15,
    },
    messageText: {
        fontSize: 16,
    },
});

export default ChatBubble;