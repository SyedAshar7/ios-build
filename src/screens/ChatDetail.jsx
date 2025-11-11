import { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    FlatList,
    KeyboardAvoidingView,
    ActivityIndicator,
    Image,
    Platform,
    Modal,
    Animated,
    PanResponder,
    Alert,
    Dimensions,
    RefreshControl
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { COLORS } from '../utils/appConfig';
import { useAuth } from '../context/AuthContext';
import { uploadToCloudinary } from '../utils/cloudinary';
import Ionicons from '@react-native-vector-icons/ionicons';
import Video from 'react-native-video';
import chatServices from '../services/chat.services';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const PAGE_SIZE = 15;

const ChatDetail = () => {
    const { user } = useAuth();
    const [inputText, setInputText] = useState('');
    const [messagesLoading, setMessagesLoading] = useState(true);
    const [messages, setMessages] = useState([]);
    const [isTyping, setIsTyping] = useState(false);
    const [typingUsers, setTypingUsers] = useState([]);
    const [currentUserId] = useState(user.id);
    const [participants, setParticipants] = useState([]);
    const [showMediaModal, setShowMediaModal] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [selectedMedia, setSelectedMedia] = useState(null);
    const [showMediaPreview, setShowMediaPreview] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [previewMedia, setPreviewMedia] = useState(null);
    const [hasMoreMessages, setHasMoreMessages] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const flatListRef = useRef(null);
    const typingTimeoutRef = useRef();
    const isInitialLoad = useRef(true);
    const slideAnim = useRef(new Animated.Value(0)).current;
    const panY = useRef(new Animated.Value(0)).current;
    const currentOffset = useRef(0);

    const navigation = useNavigation();
    const route = useRoute();
    const { chatId, chat } = route.params;

    // PanResponder for drag to close
    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: (_, gestureState) => {
                return Math.abs(gestureState.dy) > Math.abs(gestureState.dx);
            },
            onPanResponderMove: (_, gestureState) => {
                if (gestureState.dy > 0) {
                    panY.setValue(gestureState.dy);
                }
            },
            onPanResponderRelease: (_, gestureState) => {
                if (gestureState.dy > 100) {
                    closeMediaModal();
                } else {
                    Animated.spring(panY, {
                        toValue: 0,
                        useNativeDriver: true,
                    }).start();
                }
            },
        })
    ).current;

    const openMediaModal = () => {
        setShowMediaModal(true);
        panY.setValue(0);
        Animated.timing(slideAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
        }).start();
    };

    const closeMediaModal = () => {
        Animated.parallel([
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 250,
                useNativeDriver: true,
            }),
            Animated.timing(panY, {
                toValue: 300,
                duration: 250,
                useNativeDriver: true,
            })
        ]).start(() => {
            setShowMediaModal(false);
            panY.setValue(0);
        });
    };

    const modalTranslateY = Animated.add(
        slideAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [300, 0],
        }),
        panY
    );

    const modalBackgroundOpacity = slideAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 0.4],
    });

    const modalScale = panY.interpolate({
        inputRange: [0, 300],
        outputRange: [1, 0.9],
        extrapolate: 'clamp',
    });

    const loadMessages = async (isLoadMore = false) => {
        try {
            if (isLoadMore) {
                setLoadingMore(true);
            } else {
                setMessagesLoading(true);
                currentOffset.current = 0;
            }

            const offset = isLoadMore ? currentOffset.current : 0;
            const data = await chatServices.getMessages(chatId, PAGE_SIZE, offset);

            if (data.length < PAGE_SIZE) {
                setHasMoreMessages(false);
            } else {
                setHasMoreMessages(true);
            }

            if (isLoadMore) {
                // Prepend older messages
                setMessages(prev => [...data, ...prev]);
                currentOffset.current += data.length;
            } else {
                // Initial load
                setMessages(data);
                currentOffset.current = data.length;

                // Scroll to bottom after initial load
                setTimeout(() => {
                    flatListRef.current?.scrollToEnd({ animated: false });
                    isInitialLoad.current = false;
                }, 100);
            }

        } catch (error) {
            console.log('Error loading messages:', error);
            Alert.alert('Error', 'Failed to load messages');
        } finally {
            setMessagesLoading(false);
            setLoadingMore(false);
            setRefreshing(false);
        }
    };

    const handleLoadMore = () => {
        if (!loadingMore && hasMoreMessages && !messagesLoading) {
            loadMessages(true);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadMessages();
    };

    const loadParticipants = async () => {
        try {
            const data = await chatServices.getChatParticipants(chatId);
            setParticipants(data);
        } catch (error) {
            console.log('Error loading participants:', error);
        }
    };

    const handleSend = async () => {
        if ((!inputText.trim() && !selectedMedia) || isUploading) return;

        let finalMessage = inputText.trim();

        // If there's selected media, upload it first
        if (selectedMedia) {
            try {
                setIsUploading(true);
                setUploadProgress(0);

                const mediaUrl = await uploadToCloudinary(selectedMedia, (progress) => {
                    setUploadProgress(progress);
                });

                if (!mediaUrl) {
                    throw new Error('Upload failed');
                }

                // Create media payload
                if (mediaUrl) {
                    if (selectedMedia.type?.startsWith('image')) {
                        finalMessage += finalMessage ? ` %imageUrl%=${mediaUrl}` : `%imageUrl%=${mediaUrl}`;
                    } else if (selectedMedia.type?.startsWith('video')) {
                        finalMessage += finalMessage ? ` %videoUrl%=${mediaUrl}` : `%videoUrl%=${mediaUrl}`;
                    } else {
                        finalMessage += finalMessage ? ` %fileUrl%=${mediaUrl}` : `%fileUrl%=${mediaUrl}`;
                    }
                }

            } catch (error) {
                console.log('Upload failed:', error);
                Alert.alert('Upload Failed', 'Failed to upload media. Please try again.');
                setIsUploading(false);
                setUploadProgress(0);
                return;
            }
        }

        setInputText('');
        setSelectedMedia(null);
        setIsUploading(false);
        setUploadProgress(0);

        await chatServices.updateTypingStatus(chatId, false);
        setIsTyping(false);

        try {
            await chatServices.sendMessage(chatId, finalMessage);
        } catch (error) {
            console.log('Error sending message:', error);
            Alert.alert('Send Failed', 'Failed to send message. Please try again.');
        }
    };

    const handleTextChange = async (text) => {
        setInputText(text);

        if (!isTyping && text.length > 0) {
            setIsTyping(true);
            await chatServices.updateTypingStatus(chatId, true);
        }

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        typingTimeoutRef.current = setTimeout(async () => {
            setIsTyping(false);
            await chatServices.updateTypingStatus(chatId, false);
        }, 2000);
    };

    const handleTakePhoto = async () => {
        closeMediaModal();
        try {
            const result = await launchCamera({
                mediaType: 'photo',
                quality: 0.8,
                maxWidth: 2048,
                maxHeight: 2048,
            });

            if (result.assets && result.assets[0]) {
                const asset = result.assets[0];
                setSelectedMedia({
                    uri: asset.uri,
                    type: asset.type || 'image/jpeg',
                    fileName: asset.fileName || `photo_${Date.now()}.jpg`,
                    fileSize: asset.fileSize,
                    width: asset.width,
                    height: asset.height,
                    originalAsset: asset
                });
            }
        } catch (error) {
            console.log('Camera error:', error);
            Alert.alert('Error', 'Failed to take photo. Please try again.');
        }
    };

    const handleChooseFromGallery = async () => {
        closeMediaModal();
        try {
            const result = await launchImageLibrary({
                mediaType: 'mixed',
                quality: 0.8,
                selectionLimit: 1,
                maxWidth: 2048,
                maxHeight: 2048,
            });

            if (result.assets && result.assets[0]) {
                const asset = result.assets[0];
                setSelectedMedia({
                    uri: asset.uri,
                    type: asset.type || 'image/jpeg',
                    fileName: asset.fileName || `file_${Date.now()}`,
                    fileSize: asset.fileSize,
                    width: asset.width,
                    height: asset.height,
                    originalAsset: asset
                });
            }
        } catch (error) {
            console.log('Gallery error:', error);
            Alert.alert('Error', 'Failed to pick file. Please try again.');
        }
    };

    const handleChooseDocument = async () => {
        closeMediaModal();
        try {
            const result = await launchImageLibrary({
                mediaType: 'mixed', // This should allow all file types
                includeExtra: true,
                selectionLimit: 1,
            });

            if (result.assets && result.assets[0]) {
                const asset = result.assets[0];

                // For documents, we need to handle the file type properly
                let fileType = asset.type || 'application/octet-stream';
                let fileName = asset.fileName;

                // If no fileName is provided, try to extract from URI
                if (!fileName && asset.uri) {
                    const uriParts = asset.uri.split('/');
                    fileName = uriParts[uriParts.length - 1] || `document_${Date.now()}`;
                }

                setSelectedMedia({
                    uri: asset.uri,
                    type: fileType,
                    fileName: fileName,
                    fileSize: asset.fileSize,
                    width: asset.width,
                    height: asset.height,
                    originalAsset: asset
                });
            }
        } catch (error) {
            console.log('Document picker error:', error);
            Alert.alert('Error', 'Failed to pick document. Please try again.');
        }
    };

    const handleVoiceCall = () => {
        closeMediaModal();
        console.log('Voice call initiated');
        // Implement voice call functionality
    };

    const removeSelectedMedia = () => {
        setSelectedMedia(null);
    };

    // Open media preview for existing messages
    const openMediaPreview = (mediaData) => {
        setPreviewMedia(mediaData);
        setShowMediaPreview(true);
    };

    // Close media preview
    const closeMediaPreview = () => {
        setShowMediaPreview(false);
        setPreviewMedia(null);
    };

    const getFileIcon = (type) => {
        if (type?.startsWith('image')) return 'image';
        if (type?.startsWith('video')) return 'videocam';
        return 'document';
    };

    const getFileColor = (type) => {
        if (type?.startsWith('image')) return '#10B981';
        if (type?.startsWith('video')) return '#EF4444';
        return '#6B7280';
    };

    const getFileTypeName = (type) => {
        if (type?.startsWith('image')) return 'Image';
        if (type?.startsWith('video')) return 'Video';
        return 'Document';
    };

    const formatFileSize = (bytes) => {
        if (!bytes) return '';
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / 1048576).toFixed(1) + ' MB';
    };

    // Parse message to extract media URLs and text
    const parseMessageContent = (content) => {
        const imageMatch = content.match(/%imageUrl%=(.+?)(?:\s|$)/);
        const videoMatch = content.match(/%videoUrl%=(.+?)(?:\s|$)/);
        const fileMatch = content.match(/%fileUrl%=(.+?)(?:\s|$)/);

        let textContent = content;
        let mediaUrl = null;
        let mediaType = null;

        if (imageMatch) {
            mediaUrl = imageMatch[1];
            mediaType = 'image';
            textContent = textContent.replace(imageMatch[0], '').trim();
        } else if (videoMatch) {
            mediaUrl = videoMatch[1];
            mediaType = 'video';
            textContent = textContent.replace(videoMatch[0], '').trim();
        } else if (fileMatch) {
            mediaUrl = fileMatch[1];
            mediaType = 'file';
            textContent = textContent.replace(fileMatch[0], '').trim();
        }

        return {
            textContent,
            mediaUrl,
            mediaType
        };
    };

    useEffect(() => {
        loadMessages();

        if (chat.is_group) loadParticipants();

        const messageChannel = chatServices.subscribeToMessages(chatId, (message) => {
            setMessages((prev) => [...prev, message]);

            // Auto-scroll to bottom for new messages
            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
        });

        const typingChannel = chatServices.subscribeToTyping(chatId, (status) => {
            if (status.user_id !== currentUserId) {
                if (status.is_typing && status.full_name) {
                    setTypingUsers((prev) =>
                        prev.includes(status.full_name) ? prev : [...prev, status.full_name]
                    );
                } else if (status.full_name) {
                    setTypingUsers((prev) => prev.filter((u) => u !== status.full_name));
                }
            }
        });

        const participantChannel = chat.is_group
            ? chatServices.subscribeToParticipants(chatId, loadParticipants)
            : null;

        return () => {
            messageChannel.unsubscribe();
            typingChannel.unsubscribe();
            participantChannel?.unsubscribe();
            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        };
    }, [chatId]);

    const renderMessage = ({ item, index }) => {
        const isCurrentUser = item.sender_id === currentUserId;
        const showSenderName = chat.is_group && !isCurrentUser;
        const showAvatar = chat.is_group && !isCurrentUser;

        const isFirstInSequence = index === 0 || messages[index - 1].sender_id !== item.sender_id;
        const isLastInSequence = index === messages.length - 1 || messages[index + 1].sender_id !== item.sender_id;

        // Parse message content
        const { textContent, mediaUrl, mediaType } = parseMessageContent(item.content);

        return (
            <View
                style={[
                    styles.messageRow,
                    isCurrentUser ? styles.currentUserRow : styles.otherUserRow,
                ]}
            >
                {showAvatar && (
                    <View style={[styles.avatarContainer, !isLastInSequence && styles.hiddenAvatar]}>
                        {isLastInSequence && (
                            <View style={styles.avatar}>
                                <Image
                                    source={item.sender?.avatar_url ? { uri: item.sender?.avatar_url } : require('../assets/default_avatar.jpg')}
                                    style={styles.avatarImage}
                                />
                            </View>
                        )}
                    </View>
                )}

                <View style={styles.messageContent}>
                    {showSenderName && isFirstInSequence && (
                        <Text style={styles.senderName}>{item.sender?.full_name}</Text>
                    )}

                    <View
                        style={[
                            styles.messageBubble,
                            isCurrentUser ? styles.currentUserBubble : styles.otherUserBubble,
                            isFirstInSequence && (isCurrentUser ? styles.firstCurrentUserBubble : styles.firstOtherUserBubble),
                            isLastInSequence && (isCurrentUser ? styles.lastCurrentUserBubble : styles.lastOtherUserBubble),
                        ]}
                    >
                        {/* Text Content */}
                        {textContent && (
                            <Text
                                style={[
                                    styles.messageText,
                                    isCurrentUser ? styles.currentUserText : styles.otherUserText,
                                ]}
                            >
                                {textContent}
                            </Text>
                        )}

                        {/* Media Content */}
                        {mediaUrl && (
                            <View style={styles.mediaContainer}>
                                {mediaType === 'image' && (
                                    <TouchableOpacity
                                        style={styles.mediaItem}
                                        onPress={() => {
                                            openMediaPreview({
                                                uri: mediaUrl,
                                                type: 'image',
                                                fileName: `image_${item.id}.jpg`
                                            });
                                        }}
                                    >
                                        <Image
                                            source={{ uri: mediaUrl }}
                                            style={[styles.mediaImage, styles.largeMedia]}
                                            resizeMode="cover"
                                        />
                                        <View style={styles.mediaOverlay}>
                                            <Ionicons name="expand" size={24} color="#FFFFFF" />
                                        </View>
                                    </TouchableOpacity>
                                )}

                                {mediaType === 'video' && (
                                    <TouchableOpacity
                                        style={styles.mediaItem}
                                        onPress={() => {
                                            openMediaPreview({
                                                uri: mediaUrl,
                                                type: 'video',
                                                fileName: `video_${item.id}.mp4`
                                            });
                                        }}
                                    >
                                        <Video
                                            source={{ uri: mediaUrl }}
                                            style={[styles.mediaVideo, styles.largeMedia]}
                                            paused={true}
                                            resizeMode="cover"
                                        />
                                        <View style={styles.mediaOverlay}>
                                            <Ionicons name="play" size={32} color="#FFFFFF" />
                                        </View>
                                        <View style={styles.videoDuration}>
                                            <Ionicons name="videocam" size={12} color="#FFFFFF" />
                                        </View>
                                    </TouchableOpacity>
                                )}

                                {mediaType === 'file' && (
                                    <TouchableOpacity style={styles.fileItem}>
                                        <View style={[styles.fileIconContainer, { backgroundColor: getFileColor('file') }]}>
                                            <Ionicons name="document" size={24} color="#FFFFFF" />
                                        </View>
                                        <View style={styles.fileInfo}>
                                            <Text style={styles.fileName} numberOfLines={1}>
                                                {mediaUrl.split('/').pop() || 'Download File'}
                                            </Text>
                                            <Text style={styles.fileType}>Document • {formatFileSize(item.fileSize)}</Text>
                                        </View>
                                        <TouchableOpacity style={styles.downloadButton}>
                                            <Ionicons name="download" size={20} color={COLORS.primary} />
                                        </TouchableOpacity>
                                    </TouchableOpacity>
                                )}
                            </View>
                        )}

                        <View style={styles.timestampContainer}>
                            <Text style={[
                                styles.timestamp,
                                isCurrentUser ? styles.currentUserTimestamp : styles.otherUserTimestamp
                            ]}>
                                {new Date(item.created_at).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })}
                            </Text>
                            {isCurrentUser && (
                                <Ionicons
                                    name={item.read_by && item.read_by.length > 1 ? "checkmark-done" : "checkmark"}
                                    size={14}
                                    color={isCurrentUser ? '#FFFFFF' : '#9CA3AF'}
                                    style={styles.readIcon}
                                />
                            )}
                        </View>
                    </View>
                </View>
            </View>
        );
    };

    const getTypingText = () => {
        if (typingUsers.length === 0) return null;
        if (typingUsers.length === 1) return `${typingUsers[0]} is typing`;
        if (typingUsers.length === 2) return `${typingUsers[0]} and ${typingUsers[1]} are typing`;
        return `${typingUsers.length} people are typing`;
    };

    const MediaOption = ({ icon, name, onPress, color }) => (
        <TouchableOpacity style={styles.mediaOption} onPress={onPress}>
            <Animated.View
                style={[
                    styles.mediaIconContainer,
                    { backgroundColor: color },
                    {
                        transform: [{
                            scale: slideAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [0.5, 1],
                            })
                        }]
                    }
                ]}
            >
                <Ionicons name={icon} size={24} color="#FFFFFF" />
            </Animated.View>
            <Animated.Text
                style={[
                    styles.mediaOptionText,
                    {
                        opacity: slideAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0, 1],
                        })
                    }
                ]}
            >
                {name}
            </Animated.Text>
        </TouchableOpacity>
    );

    if (messagesLoading && messages.length === 0) {
        return (
            <SafeAreaView style={styles.loadingContainer}>
                <View style={styles.loadingContent}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={styles.loadingText}>Loading messages...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Custom Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.replace("ChatList")}
                    >
                        <Ionicons name="arrow-back" size={24} color="#1F2937" />
                    </TouchableOpacity>

                    <View style={styles.headerUserInfo}>
                        {
                            !chat.is_group && (
                                <Image
                                    source={chat.other_user.avatar_url ? { uri: chat.other_user.avatar_url } : require('../assets/default_avatar.jpg')}
                                    style={styles.headerAvatar}
                                />
                            )
                        }
                        <View style={styles.headerTextContainer}>
                            <Text style={styles.headerTitle} numberOfLines={1}>
                                {chat.is_group ? chat.group_name || 'Group Chat' : chat.other_user?.full_name || 'Chat'}
                            </Text>

                            {typingUsers.length > 0 ? (
                                <View style={styles.typingHeaderIndicator}>
                                    <View style={styles.typingHeaderDots}>
                                        <View style={[styles.typingHeaderDot, styles.typingHeaderDot1]} />
                                        <View style={[styles.typingHeaderDot, styles.typingHeaderDot2]} />
                                        <View style={[styles.typingHeaderDot, styles.typingHeaderDot3]} />
                                    </View>
                                    <Text style={styles.headerSubtitle}>
                                        {getTypingText()}
                                    </Text>
                                </View>
                            ) : (
                                <Text style={styles.headerSubtitle}>
                                    {chat.is_group ? `${participants.length} members` : 'Online'}
                                </Text>
                            )}
                        </View>
                    </View>
                </View>

                <TouchableOpacity
                    // onPress={() => navigation.navigate('ChatInfo', { chatId, chat })}
                    style={styles.headerInfoButton}
                >
                    <Ionicons name="ellipsis-vertical" size={20} color="#1F2937" />
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView
                style={styles.keyboardView}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 120 : 0}
            >
                {/* Background Pattern */}
                <View style={styles.backgroundPattern} />

                <FlatList
                    ref={flatListRef}
                    data={messages}
                    keyExtractor={(item) => item.id}
                    renderItem={renderMessage}
                    contentContainerStyle={styles.messagesList}
                    showsVerticalScrollIndicator={false}
                    inverted={false}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.3}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            colors={[COLORS.primary]}
                            tintColor={COLORS.primary}
                        />
                    }
                    ListHeaderComponent={
                        loadingMore ? (
                            <View style={styles.loadMoreContainer}>
                                <ActivityIndicator size="small" color={COLORS.primary} />
                            </View>
                        ) : !hasMoreMessages && messages.length > 0 ? (
                            <View style={styles.loadMoreContainer}>
                                <Text style={styles.noMoreText}>Beginning of conversation</Text>
                            </View>
                        ) : null
                    }
                    ListEmptyComponent={
                        !messagesLoading && (
                            <View style={styles.emptyState}>
                                <Ionicons name="chatbubble-ellipses" size={64} color="#D1D5DB" />
                                <Text style={styles.emptyStateTitle}>No messages yet</Text>
                                <Text style={styles.emptyStateSubtitle}>
                                    Start a conversation by sending a message
                                </Text>
                            </View>
                        )
                    }
                    maintainVisibleContentPosition={{
                        minIndexForVisible: 0,
                        autoscrollToTopThreshold: 10,
                    }}
                />

                {typingUsers.length > 0 && (
                    <View style={styles.typingIndicator}>
                        <View style={styles.typingContent}>
                            <View style={styles.typingDots}>
                                <View style={[styles.typingDot, styles.typingDot1]} />
                                <View style={[styles.typingDot, styles.typingDot2]} />
                                <View style={[styles.typingDot, styles.typingDot3]} />
                            </View>
                            <Text style={styles.typingText}>{getTypingText()}</Text>
                        </View>
                    </View>
                )}

                {/* Upload Progress */}
                {isUploading && (
                    <View style={styles.uploadProgressContainer}>
                        <View style={styles.uploadProgress}>
                            <View style={styles.uploadProgressHeader}>
                                <Text style={styles.uploadProgressText}>
                                    Uploading {getFileTypeName(selectedMedia?.type)}...
                                </Text>
                                <Text style={styles.uploadProgressPercent}>
                                    {uploadProgress}%
                                </Text>
                            </View>
                            <View style={styles.progressBar}>
                                <View
                                    style={[
                                        styles.progressFill,
                                        { width: `${uploadProgress}%` }
                                    ]}
                                />
                            </View>
                        </View>
                    </View>
                )}

                {/* Selected Media Preview */}
                {selectedMedia && !isUploading && (
                    <View style={styles.selectedMediaContainer}>
                        <View style={styles.selectedMedia}>
                            {selectedMedia.type?.startsWith('image') ? (
                                <Image
                                    source={{ uri: selectedMedia.uri }}
                                    style={styles.selectedMediaImage}
                                    resizeMode="cover"
                                />
                            ) : selectedMedia.type?.startsWith('video') ? (
                                <Video
                                    source={{ uri: selectedMedia.uri }}
                                    style={styles.selectedMediaVideo}
                                    paused={true}
                                    resizeMode="cover"
                                />
                            ) : (
                                <View style={styles.selectedFile}>
                                    <View style={[styles.fileIconContainer, { backgroundColor: getFileColor(selectedMedia.type) }]}>
                                        <Ionicons name={getFileIcon(selectedMedia.type)} size={24} color="#FFFFFF" />
                                    </View>
                                    <View style={styles.fileInfo}>
                                        <Text style={styles.fileName} numberOfLines={1}>
                                            {selectedMedia.fileName || selectedMedia.uri.split('/').pop()}
                                        </Text>
                                        <Text style={styles.fileType}>
                                            {getFileTypeName(selectedMedia.type)} • {formatFileSize(selectedMedia.fileSize)}
                                        </Text>
                                    </View>
                                </View>
                            )}
                            <TouchableOpacity
                                style={styles.removeMediaButton}
                                onPress={removeSelectedMedia}
                            >
                                <Ionicons name="close" size={20} color="#FFFFFF" />
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                <View style={styles.inputContainer}>
                    <TouchableOpacity
                        style={styles.attachButton}
                        onPress={openMediaModal}
                        disabled={isUploading}
                    >
                        <Ionicons
                            name="add"
                            size={24}
                            color={isUploading ? '#9CA3AF' : COLORS.primary}
                        />
                    </TouchableOpacity>

                    <View style={styles.inputWrapper}>
                        <TextInput
                            style={[
                                styles.input,
                                isUploading && styles.inputDisabled
                            ]}
                            value={inputText}
                            onChangeText={handleTextChange}
                            placeholder="Type a message..."
                            placeholderTextColor="#9CA3AF"
                            multiline
                            maxLength={500}
                            editable={!isUploading}
                        />
                        {inputText.length > 0 && (
                            <Text style={styles.charCount}>
                                {inputText.length}/500
                            </Text>
                        )}
                    </View>

                    <TouchableOpacity
                        style={[
                            styles.sendButton,
                            (!inputText.trim() && !selectedMedia) && styles.sendButtonDisabled,
                            isUploading && styles.sendButtonDisabled
                        ]}
                        onPress={handleSend}
                        disabled={(!inputText.trim() && !selectedMedia) || isUploading}
                    >
                        {isUploading ? (
                            <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : inputText.trim() || selectedMedia ? (
                            <Ionicons name="send" size={20} color="#FFFFFF" />
                        ) : (
                            <Ionicons name="mic" size={20} color="#6B7280" />
                        )}
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>

            {/* Media Options Modal */}
            <Modal
                visible={showMediaModal}
                transparent
                animationType="none"
                onRequestClose={closeMediaModal}
                statusBarTranslucent
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={closeMediaModal}
                >
                    <Animated.View
                        style={[
                            styles.modalBackground,
                            { opacity: modalBackgroundOpacity }
                        ]}
                    />
                </TouchableOpacity>

                <Animated.View
                    style={[
                        styles.mediaModal,
                        {
                            transform: [
                                { translateY: modalTranslateY },
                                { scale: modalScale }
                            ]
                        }
                    ]}
                    {...panResponder.panHandlers}
                >
                    <View style={styles.modalHeader}>
                        <View style={styles.modalHandle} />
                        <Text style={styles.modalTitle}>Share Content</Text>
                    </View>

                    <View style={styles.mediaOptionsRow}>
                        <MediaOption
                            icon="camera"
                            name="Camera"
                            color="#EF4444"
                            onPress={handleTakePhoto}
                        />
                        <MediaOption
                            icon="images"
                            name="Gallery"
                            color="#10B981"
                            onPress={handleChooseFromGallery}
                        />
                        <MediaOption
                            icon="document"
                            name="Document"
                            color="#8B5CF6"
                            onPress={handleChooseDocument}
                        />
                        <MediaOption
                            icon="call"
                            name="Voice Call"
                            color="#3B82F6"
                            onPress={handleVoiceCall}
                        />
                    </View>
                </Animated.View>
            </Modal>

            {/* Media Preview Modal */}
            <Modal
                visible={showMediaPreview}
                transparent
                animationType="fade"
                onRequestClose={closeMediaPreview}
                statusBarTranslucent
            >
                <View style={styles.previewModal}>
                    <TouchableOpacity
                        style={styles.previewCloseButton}
                        onPress={closeMediaPreview}
                    >
                        <Ionicons name="close" size={28} color="#FFFFFF" />
                    </TouchableOpacity>

                    {previewMedia?.type?.startsWith('image') ? (
                        <Image
                            source={{ uri: previewMedia.uri }}
                            style={styles.previewImage}
                            resizeMode="contain"
                        />
                    ) : previewMedia?.type?.startsWith('video') ? (
                        <Video
                            source={{ uri: previewMedia.uri }}
                            style={styles.previewVideo}
                            controls={true}
                            resizeMode="contain"
                            paused={false}
                        />
                    ) : null}
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    // Header Styles
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    headerUserInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    headerTextContainer: {
        marginLeft: 12,
    },
    backButton: {
        padding: 8,
        marginRight: 8,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1F2937',
    },
    headerSubtitle: {
        fontSize: 12,
        color: COLORS.primary,
        marginTop: 2,
        fontWeight: '500',
    },
    headerAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20
    },
    typingHeaderIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    typingHeaderDots: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },
    typingHeaderDot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: COLORS.primary,
    },
    typingHeaderDot1: { opacity: 0.4 },
    typingHeaderDot2: { opacity: 0.7 },
    typingHeaderDot3: { opacity: 1 },
    headerInfoButton: {
        padding: 8,
    },
    keyboardView: {
        flex: 1,
    },
    backgroundPattern: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: '#F8FAFC',
        opacity: 0.6,
    },
    loadingContainer: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingContent: {
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#6B7280',
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 80,
    },
    emptyStateTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#6B7280',
        marginTop: 16,
    },
    emptyStateSubtitle: {
        fontSize: 14,
        color: '#9CA3AF',
        marginTop: 8,
        textAlign: 'center',
    },
    messagesList: {
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    messageRow: {
        flexDirection: 'row',
        marginBottom: 8,
        alignItems: 'flex-end',
    },
    currentUserRow: {
        justifyContent: 'flex-end',
    },
    otherUserRow: {
        justifyContent: 'flex-start',
    },
    messageContent: {
        maxWidth: '80%',
    },
    avatarContainer: {
        width: 32,
        marginRight: 8,
    },
    hiddenAvatar: {
        opacity: 0,
    },
    avatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        overflow: 'hidden',
    },
    avatarImage: {
        width: 32,
        height: 32,
        borderRadius: 16,
    },
    senderName: {
        fontSize: 12,
        fontWeight: '600',
        color: '#6B7280',
        marginBottom: 4,
        marginLeft: 12,
    },
    messageBubble: {
        padding: 12,
        borderRadius: 20,
        marginBottom: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderWidth: 1,
    },
    currentUserBubble: {
        backgroundColor: COLORS.primary,
        borderBottomRightRadius: 8,
        borderColor: 'transparent',
    },
    otherUserBubble: {
        backgroundColor: '#FFFFFF',
        borderBottomLeftRadius: 8,
        borderColor: '#E5E7EB',
    },
    firstCurrentUserBubble: {
        borderTopRightRadius: 20,
    },
    firstOtherUserBubble: {
        borderTopLeftRadius: 20,
    },
    lastCurrentUserBubble: {
        borderBottomRightRadius: 20,
    },
    lastOtherUserBubble: {
        borderBottomLeftRadius: 20,
    },
    messageText: {
        fontSize: 16,
        lineHeight: 22,
        fontWeight: '400',
        marginBottom: 8,
    },
    currentUserText: {
        color: '#FFFFFF',
    },
    otherUserText: {
        color: '#1F2937',
    },
    mediaContainer: {
        marginBottom: 8,
    },
    mediaItem: {
        position: 'relative',
        borderRadius: 12,
        overflow: 'hidden',
    },
    mediaImage: {
        borderRadius: 12,
    },
    mediaVideo: {
        borderRadius: 12,
    },
    largeMedia: {
        width: 280,
        height: 300,
    },
    mediaOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    videoDuration: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: 'rgba(0,0,0,0.7)',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },
    fileItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    fileIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    fileInfo: {
        flex: 1,
    },
    fileName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 4,
    },
    fileType: {
        fontSize: 12,
        color: '#6B7280',
    },
    downloadButton: {
        padding: 8,
    },
    timestampContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        marginTop: 4,
    },
    timestamp: {
        fontSize: 11,
        opacity: 0.8,
    },
    currentUserTimestamp: {
        color: '#E5E7EB',
    },
    otherUserTimestamp: {
        color: '#9CA3AF',
    },
    readIcon: {
        marginLeft: 4,
    },
    typingIndicator: {
        paddingHorizontal: 20,
        paddingVertical: 8,
    },
    typingContent: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 20,
        alignSelf: 'flex-start',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    typingDots: {
        flexDirection: 'row',
        marginRight: 12,
        alignItems: 'center',
    },
    typingDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.primary,
        marginHorizontal: 2,
    },
    typingDot1: {
        opacity: 0.4,
        transform: [{ scale: 0.8 }],
    },
    typingDot2: {
        opacity: 0.7,
        transform: [{ scale: 0.9 }],
    },
    typingDot3: {
        opacity: 1,
        transform: [{ scale: 1 }],
    },
    typingText: {
        fontSize: 14,
        color: '#6B7280',
        fontWeight: '500',
    },
    // Selected Media Styles
    selectedMediaContainer: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    selectedMedia: {
        position: 'relative',
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    selectedMediaImage: {
        width: '100%',
        height: 250,
        borderRadius: 16,
    },
    selectedMediaVideo: {
        width: '100%',
        height: 250,
        borderRadius: 16,
    },
    selectedFile: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        padding: 20,
        borderRadius: 16,
    },
    removeMediaButton: {
        position: 'absolute',
        top: 12,
        right: 12,
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
    },
    // Upload Progress Styles
    uploadProgressContainer: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    uploadProgress: {
        backgroundColor: '#F9FAFB',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    uploadProgressHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    uploadProgressText: {
        fontSize: 14,
        color: '#1F2937',
        fontWeight: '600',
    },
    uploadProgressPercent: {
        fontSize: 14,
        color: COLORS.primary,
        fontWeight: '700',
    },
    progressBar: {
        height: 6,
        backgroundColor: '#E5E7EB',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: COLORS.primary,
        borderRadius: 3,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        padding: 16,
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    attachButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    inputWrapper: {
        flex: 1,
        position: 'relative',
    },
    input: {
        backgroundColor: '#F9FAFB',
        borderRadius: 24,
        paddingHorizontal: 18,
        paddingVertical: 12,
        paddingBottom: 14,
        marginRight: 12,
        fontSize: 16,
        color: '#1F2937',
        maxHeight: 100,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        fontWeight: '400',
    },
    inputDisabled: {
        backgroundColor: '#F3F4F6',
        color: '#9CA3AF',
    },
    charCount: {
        position: 'absolute',
        bottom: 8,
        right: 20,
        fontSize: 11,
        color: '#9CA3AF',
    },
    sendButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    sendButtonDisabled: {
        backgroundColor: '#F3F4F6',
        shadowOpacity: 0,
        elevation: 0,
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    modalBackground: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#000000',
    },
    mediaModal: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        paddingBottom: 34,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 8,
    },
    modalHeader: {
        alignItems: 'center',
        marginBottom: 24,
    },
    modalHandle: {
        width: 40,
        height: 4,
        backgroundColor: '#D1D5DB',
        borderRadius: 2,
        marginBottom: 16,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1F2937',
    },
    mediaOptionsRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    mediaOption: {
        alignItems: 'center',
        padding: 12,
    },
    mediaIconContainer: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    mediaOptionText: {
        color: '#374151',
        fontSize: 12,
        fontWeight: '600',
        marginTop: 4,
    },
    // Preview Modal Styles
    previewModal: {
        flex: 1,
        backgroundColor: '#000000',
        justifyContent: 'center',
        alignItems: 'center',
    },
    previewCloseButton: {
        position: 'absolute',
        top: 60,
        right: 20,
        zIndex: 1000,
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    previewImage: {
        width: screenWidth,
        height: screenHeight,
    },
    previewVideo: {
        width: screenWidth,
        height: screenHeight,
    },
    loadMoreContainer: {
        paddingVertical: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    loadMoreText: {
        marginTop: 8,
        fontSize: 14,
        color: '#6B7280',
        fontWeight: '500',
    },
    noMoreText: {
        fontSize: 14,
        color: '#9CA3AF',
        fontWeight: '500',
        fontStyle: 'italic',
    },
});

export default ChatDetail;