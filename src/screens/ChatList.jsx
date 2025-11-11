import { useState, useEffect, useRef, useCallback } from 'react';
import { COLORS } from '../utils/appConfig';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, TextInput, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../Config/supabase';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import Ionicons from '@react-native-vector-icons/ionicons';
import LottieAnimation from '../components/LottieAnimation';
import chatServices from '../services/chat.services';

const ChatList = () => {
    const navigate = useNavigation();
    const { user } = useAuth();

    const [isMicActive, setIsMicActive] = useState(false);
    const [firstSelected, setFirstSelected] = useState(false);
    const [selectedChats, setSelectedChats] = useState([]);

    const [chats, setChats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentUserId] = useState(user.id);

    const loadChats = async () => {
        try {
            const data = await chatServices.getChats();
            setChats(data);
        } catch (error) {
            console.log('Error loading chats:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateChatWithNewMessage = async (newMessage) => {
        // const { data: participant } = await supabase
        //     .from('chat_participants')
        //     .select('chat_id')
        //     .eq('chat_id', newMessage.chat_id)
        //     .eq('user_id', currentUserId)
        //     .single();

        // console.log('Participant:', participant);

        // if (!participant) return;

        const existingChatIndex = chats.findIndex((chat) => {
            return chat.id === newMessage.chat_id;
        });

        if (existingChatIndex >= 0) {
            const updatedChats = [...chats];

            updatedChats[existingChatIndex] = {
                ...updatedChats[existingChatIndex],
                last_message: newMessage,
            };

            const [updatedChat] = updatedChats.splice(existingChatIndex, 1);

            console.log([updatedChat, ...updatedChats]);

            setChats([updatedChat, ...updatedChats]);
        } else {
            await loadChats();
        }
    };

    const updateUserOnlineStatus = (updatedProfile) => {
        setChats((prevChats) =>
            prevChats.map((chat) => {
                if (chat.is_group) {
                    // Update online status for group participants
                    return {
                        ...chat,
                        participants: chat.participants?.map(p =>
                            p.id === updatedProfile.id
                                ? { ...p, online_status: updatedProfile.online_status }
                                : p
                        ),
                    };
                } else {
                    // Update online status for direct chat
                    return chat.other_user?.id === updatedProfile.id
                        ? {
                            ...chat,
                            other_user: {
                                ...chat.other_user,
                                online_status: updatedProfile.online_status,
                                last_seen: updatedProfile.last_seen,
                            },
                        }
                        : chat;
                }
            })
        );
    };

    useEffect(() => {
        loadChats();
    }, []);

    useEffect(() => {
        if (!currentUserId) return;

        const chatParticipantsChannel = supabase
            .channel('chat-participants-changes')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'chat_participants',
                    filter: `user_id=eq.${currentUserId}`,
                },
                async () => {
                    await loadChats();
                }
            )
            .subscribe();

        const messagesChannel = supabase
            .channel('all-messages-changes')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages',
                },
                async (payload) => {
                    await updateChatWithNewMessage(payload.new);
                }
            )
            .subscribe();

        const onlineStatusChannel = supabase
            .channel('profiles-online-status')
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'profiles',
                },
                (payload) => {
                    updateUserOnlineStatus(payload.new);
                }
            )
            .subscribe();

        return () => {
            chatParticipantsChannel.unsubscribe();
            messagesChannel.unsubscribe();
            onlineStatusChannel.unsubscribe();
        };
    }, [currentUserId, updateChatWithNewMessage, updateUserOnlineStatus]);

    const getChatTitle = (chat) => {
        if (chat.is_group) {
            return chat.group_name || 'Unnamed Group';
        }
        return chat.other_user?.full_name || 'Unknown User';
    };

    const getChatSubtitle = (chat) => {
        if (chat.is_group) {
            return `Created by ${chat.created_by.full_name}`;
        }
        if (chat.last_message?.content.includes('%imageUrl%=')) {
            return '📷 Image';
        } else if (chat.last_message?.content.includes('%videoUrl%=')) {
            return '🎥 Video';
        } else if (chat.last_message?.content.includes('%fileUrl%=')) {
            return '📎 File';
        } else {
            return chat.last_message?.content || 'No messages yet';
        }
    };

    const getChatAvatar = (chat) => {
        if (chat.is_group) {
            return chat?.group_avatar_url;
        }
        return chat.other_user?.avatar_url;
    };

    const getOnlineStatus = (chat) => {
        if (chat.is_group) {
            return chat.participants?.some(p => p.online_status) || false;
        }
        return chat.other_user?.online_status || false;
    };

    const formatTimestamp = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

        if (diffInHours < 24) {
            return date.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
            });
        } else if (diffInHours < 48) {
            return 'Yesterday';
        } else {
            return date.toLocaleDateString([], {
                month: 'short',
                day: 'numeric',
            });
        }
    };

    const getGroupLastMessageSenderName = (chat) => {
        if (chat.is_group && chat.last_message) {
            const senderId = chat.last_message.sender_id;
            if (senderId === currentUserId) return 'You';
            const participant = chat.participants?.find(p => p.id === senderId);
            return participant?.full_name || 'Unknown User';
        }
        return '';
    }

    const renderChatItem = ({ item }) => (
        <TouchableOpacity
            style={styles.chatItem}
            onPress={() =>
                navigate.navigate('ChatDetail', {
                    chatId: item.id,
                    chat: item,
                })
            }
        >
            <View style={styles.avatarContainer}>
                <Image
                    source={getChatAvatar(item) ? { uri: getChatAvatar(item) } : require('../assets/default_avatar.jpg')}
                    style={styles.avatar}
                />
                {getOnlineStatus(item) && !item.is_group && (
                    <View style={styles.onlineIndicator} />
                )}
                {item.is_group && (
                    <View style={styles.groupBadge}>
                        <Text style={styles.groupBadgeText}>
                            {item.participants?.length || 0}
                        </Text>
                    </View>
                )}
            </View>

            <View style={styles.chatInfo}>
                <View style={styles.chatHeader}>
                    <Text style={styles.chatTitle}>{getChatTitle(item)}</Text>
                    {item.last_message && (
                        <Text style={styles.timestamp}>
                            {formatTimestamp(item.last_message.created_at)}
                        </Text>
                    )}
                </View>
                <Text style={styles.chatSubtitle} numberOfLines={1}>
                    {item.is_group && item.last_message
                        ? `${getGroupLastMessageSenderName(item)}: ${item.last_message.content}`
                        : getChatSubtitle(item)}
                </Text>
            </View>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    const toggleSelection = (_id, isLongPress = false) => {
        // if (!firstSelected) {
        //     if (isLongPress) {
        //         setSelectedChats([_id]);
        //         setFirstSelected(true);
        //     }
        // } else {
        //     setSelectedChats((prevSelected) => {
        //         const updatedSelectedChats = prevSelected.includes(_id) ? prevSelected.filter((chatId) => chatId !== _id) : [...prevSelected, _id];
        //         if (updatedSelectedChats.length === 0) setFirstSelected(false);
        //         return updatedSelectedChats;
        //     });
        // }
    };

    const handleDeleteChats = () => {
        // Dialog.show({
        //     type: ALERT_TYPE.WARNING,
        //     title: 'Delete Chats?',
        //     textBody: 'Are you sure you want to delete the selected chats?',
        //     button: 'Yes',
        //     closeOnOverlayTap: true,
        //     onPressButton: () => {
        //         const filteredChats = chatList.filter((chat) => !selectedChats.includes(chat._id));
        //         setChatList(filteredChats);
        //         setSelectedChats([]);
        //         setFirstSelected(false);
        //         Dialog.hide();
        //     },
        // });
    };

    const handleDeselectAll = () => {
        setSelectedChats([]);
        setFirstSelected(false);
    };

    const handleChatDetails = (chatId) => {
        // if (firstSelected) {
        //     toggleSelection(_id);
        //     return;
        // }

        // for (let i of chats) {
        //     if (i._id === chatId) {
        //         setSelectedChat(i);
        //     }
        // }

        // navigate.navigate('ChatDetail', { chatId });
    }

    const formatCustomDate = (givenDate) => {
        const date = new Date(givenDate);
        const now = new Date();

        const isToday =
            date.toDateString() === now.toDateString();

        const yesterday = new Date();
        yesterday.setDate(now.getDate() - 1);

        const isYesterday =
            date.toDateString() === yesterday.toDateString();

        if (isToday) {
            const options = { hour: 'numeric', minute: '2-digit', hour12: true };
            return date.toLocaleTimeString(undefined, options);
        } else if (isYesterday) {
            return 'Yesterday';
        } else {
            const mm = String(date.getMonth() + 1).padStart(2, '0');
            const dd = String(date.getDate()).padStart(2, '0');
            const yy = String(date.getFullYear()).slice(-2);
            return `${mm}/${dd}/${yy}`;
        }
    }

    const renderItem = ({ item }) => {
        const isSelected = selectedChats.includes(item._id);
        return (
            <TouchableOpacity
                style={[styles.messageContainer, isSelected && styles.selectedMessage]}
                onPress={() => handleChatDetails(item._id)}
                onLongPress={() => !firstSelected && toggleSelection(item._id, true)}
            >
                {
                    receiverUser(item).avatar !== null ? (
                        <Image
                            source={{ uri: receiverUser(item).avatar }}
                            style={styles.profileImage}
                        />
                    ) : (
                        <Image
                            source={require('../assets/default_avatar.jpg')}
                            style={styles.profileImage}
                        />
                    )
                }


                <View style={styles.messageDetails}>
                    <Text style={styles.userName}>{receiverUser(item).fullName}</Text>

                    <Text style={styles.messageInfo}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                            <Text numberOfLines={1} style={styles.messageInfo}>
                                {item.latestMessage.sender._id === authUser._id ? 'You: ' : ''}
                                {item.latestMessage.content}
                            </Text>
                        </View>
                    </Text>
                </View>

                <Text style={styles.timeText}>{formatCustomDate(item.latestMessage.createdAt)}</Text>

                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, position: 'relative', top: 5 }}>
                    {
                        onlineUsers[receiverUser(item)._id] && (
                            <>
                                <MaterialIcons name="circle" size={10} color="green" />
                                <Text>Online</Text>
                            </>
                        )
                    }
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <View style={[styles.header, { display: selectedChats.length > 0 ? 'flex' : 'none', justifyContent: 'space-between', alignItems: 'center' }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <TouchableOpacity onPress={handleDeselectAll}><MaterialIcons name="arrow-back" size={24} color="#000" style={styles.icon} /></TouchableOpacity>
                    {selectedChats.length > 0 && (
                        <Text style={styles.selectedCount}>({selectedChats.length}) Selected</Text>
                    )}
                </View>
                <TouchableOpacity onPress={handleDeleteChats}>
                    <Ionicons name="trash-outline" size={24} color={COLORS.error} />
                </TouchableOpacity>
            </View>

            <View style={styles.searchContainer}>
                <MaterialIcons name="search" size={24} color="#888" style={styles.icon} />
                <TextInput
                    style={styles.input}
                    placeholder="Search names, or numbers"
                    placeholderTextColor="#888"
                />
                <TouchableOpacity onPress={() => setIsMicActive(!isMicActive)}>
                    <MaterialIcons
                        name="mic"
                        size={24}
                        color={isMicActive ? COLORS.primary : '#888'}
                        style={styles.icon}
                    />
                </TouchableOpacity>
            </View>

            {
                chats.length > 0 ? (
                    <FlatList
                        data={chats}
                        renderItem={renderChatItem}
                        keyExtractor={(item) => item.id}
                        showsVerticalScrollIndicator={false}
                    />
                ) : (
                    <View>
                        <LottieAnimation source={require('../assets/noChatAnimation.json')} />
                        <Text style={styles.noChatsText}>No Chats</Text>
                    </View>
                )
            }

            <TouchableOpacity style={styles.fab} onPress={() => navigate.navigate('AddGroupOrPrivateChat')}>
                <MaterialIcons name="add" size={30} color="#fff" />
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        paddingTop: 16,
    },
    messageContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8f8f8',
        padding: 16,
        marginBottom: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    selectedMessage: {
        borderColor: '#4CAF50',
        borderWidth: 2,
    },
    profileImage: {
        width: 50,
        height: 50,
        borderRadius: 25,
    },
    messageDetails: {
        flex: 1,
        gap: 2,
        marginLeft: 10,
    },
    userName: {
        fontWeight: 'bold',
        fontSize: 16,
    },
    messageInfo: {
        color: '#888',
        fontSize: 14,
    },
    timeText: {
        color: '#888',
        fontSize: 12,
        position: 'absolute',
        top: 10,
        right: 10,
    },
    fab: {
        position: 'absolute',
        bottom: 30,
        right: 30,
        backgroundColor: COLORS.primary,
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        marginVertical: 10,
        paddingVertical: 10,
        flexDirection: 'row',
        alignItems: 'center'
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f7f8f9',
        borderRadius: 10,
        padding: 10,
        marginVertical: 10,
        marginBottom: 25,
        borderWidth: 1,
        borderColor: '#ccc',
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#555',
        marginLeft: 10,
    },
    icon: {
        marginRight: 10,
    },
    selectedCount: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginLeft: 10
    },
    iconsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    noChatsText: {
        fontSize: 25,
        fontWeight: 'bold',
        color: '#888',
        textAlign: 'center',
    },











    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    chatItem: {
        flexDirection: 'row',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    avatarContainer: {
        position: 'relative',
        marginRight: 12,
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#e0e0e0',
    },
    onlineIndicator: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#4CAF50',
        borderWidth: 2,
        borderColor: '#fff',
    },
    groupBadge: {
        position: 'absolute',
        bottom: -2,
        right: -2,
        backgroundColor: '#007AFF',
        borderRadius: 10,
        width: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    groupBadgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: '600',
    },
    chatInfo: {
        flex: 1,
        justifyContent: 'center',
    },
    chatHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    chatTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
    },
    timestamp: {
        fontSize: 12,
        color: '#999',
    },
    chatSubtitle: {
        fontSize: 14,
        color: '#666',
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 20,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
    fabText: {
        color: '#fff',
        fontSize: 28,
        fontWeight: '300',
    },
});

export default ChatList;