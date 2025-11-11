import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    useWindowDimensions,
    TextInput,
    ActivityIndicator,
    Animated,
    KeyboardAvoidingView,
    Platform,
    FlatList,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import Video from 'react-native-video';

const PostDetail = () => {
    const [post, setPost] = useState(null);
    const [liked, setLiked] = useState(false);
    const [saved, setSaved] = useState(false);
    const [likeCount, setLikeCount] = useState(0);
    const [comment, setComment] = useState('');
    const [comments, setComments] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [imageLoading, setImageLoading] = useState(true);
    const [isVideoPaused, setIsVideoPaused] = useState(false);
    const [isBuffering, setIsBuffering] = useState(false);

    const videoRef = useRef(null);
    const scrollViewRef = useRef(null);
    const fadeAnim = useRef(new Animated.Value(0)).current;

    const navigation = useNavigation();

    const route = useRoute();

    const { height } = useWindowDimensions();

    // Mock post data - replace with actual API call
    useEffect(() => {
        // Simulate API call
        setTimeout(() => {
            const mockPost = {
                id: route.params?.postId || '1',
                user: {
                    id: '1',
                    username: 'johndoe',
                    fullName: 'John Doe',
                    profileImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face',
                    isVerified: true,
                },
                imageVideoUrl: route.params?.postUri || 'https://images.unsplash.com/photo-1682686581556-a3f0ee0ed556?w=800&h=800&fit=crop',
                contentType: route.params?.type || 'image', // 'image' or 'video'
                caption: 'Beautiful sunset at the beach! 🌅 There\'s something magical about watching the sun dip below the horizon. The colors, the peace, the moment... #sunset #beach #nature #photography',
                likesCount: 1256,
                commentsCount: 89,
                sharesCount: 24,
                createdAt: '2024-01-15T10:30:00Z',
                location: 'Santa Monica Beach, CA',
                myLike: false,
                mySave: false,
            };

            const mockComments = [
                {
                    id: '1',
                    user: {
                        id: '2',
                        username: 'sarahj',
                        fullName: 'Sarah Johnson',
                        profileImage: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400&h=400&fit=crop&crop=face',
                    },
                    content: 'This is absolutely stunning! 😍',
                    likes: 12,
                    isLiked: false,
                    createdAt: '2024-01-15T11:00:00Z',
                    replies: [
                        {
                            id: '1-1',
                            user: {
                                id: '1',
                                username: 'johndoe',
                                fullName: 'John Doe',
                                profileImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face',
                            },
                            content: 'Thank you Sarah! 🙏',
                            likes: 3,
                            isLiked: false,
                            createdAt: '2024-01-15T11:30:00Z',
                        }
                    ]
                },
                {
                    id: '2',
                    user: {
                        id: '3',
                        username: 'mike_t',
                        fullName: 'Mike Thompson',
                        profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
                    },
                    content: 'What camera did you use for this shot? The quality is amazing!',
                    likes: 8,
                    isLiked: true,
                    createdAt: '2024-01-15T12:15:00Z',
                    replies: []
                },
                {
                    id: '3',
                    user: {
                        id: '4',
                        username: 'emily_rose',
                        fullName: 'Emily Rose',
                        profileImage: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face',
                    },
                    content: 'The colors are incredible! Perfect timing 👌',
                    likes: 15,
                    isLiked: false,
                    createdAt: '2024-01-15T14:20:00Z',
                    replies: []
                }
            ];

            setPost(mockPost);
            setLiked(mockPost.myLike);
            setSaved(mockPost.mySave);
            setLikeCount(mockPost.likesCount);
            setComments(mockComments);
            setIsLoading(false);

            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 500,
                useNativeDriver: true,
            }).start();
        }, 1000);
    }, [route.params]);

    const handleLike = () => {
        const newLiked = !liked;
        setLiked(newLiked);
        setLikeCount(newLiked ? likeCount + 1 : Math.max(0, likeCount - 1));

        // API call to like/unlike post would go here
    };

    const handleSave = () => {
        setSaved(!saved);
        // API call to save/unsave post would go here
    };

    const handleCommentSubmit = () => {
        if (comment.trim() === '') return;

        const newComment = {
            id: Date.now().toString(),
            user: {
                id: 'current-user', // Current logged in user
                username: 'currentuser',
                fullName: 'Current User',
                profileImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&h=400&fit=crop&crop=face',
            },
            content: comment.trim(),
            likes: 0,
            isLiked: false,
            createdAt: new Date().toISOString(),
            replies: [],
        };

        setComments(prev => [newComment, ...prev]);
        setComment('');

        // Scroll to top to show new comment
        scrollViewRef.current?.scrollTo({ y: 0, animated: true });

        // API call to add comment would go here
    };

    const handleLikeComment = (commentId) => {
        setComments(prev =>
            prev.map(comment =>
                comment.id === commentId
                    ? {
                        ...comment,
                        isLiked: !comment.isLiked,
                        likes: comment.isLiked ? comment.likes - 1 : comment.likes + 1
                    }
                    : comment
            )
        );
    };

    const handleUserPress = (user) => {
        navigation.navigate('UserProfile', { userId: user.id });
    };

    const handleShare = () => {
        // Implement share functionality
        console.log('Share post:', post.id);
    };

    const toggleVideoPlayback = () => {
        setIsVideoPaused(!isVideoPaused);
    };

    const formatCount = (count) => {
        if (count >= 1000000) {
            return (count / 1000000).toFixed(1) + 'M';
        } else if (count >= 1000) {
            return (count / 1000).toFixed(1) + 'K';
        }
        return count.toString();
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInMinutes = Math.floor((now - date) / (1000 * 60));
        const diffInHours = Math.floor(diffInMinutes / 60);
        const diffInDays = Math.floor(diffInHours / 24);

        if (diffInMinutes < 1) return 'Just now';
        if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
        if (diffInHours < 24) return `${diffInHours}h ago`;
        if (diffInDays < 7) return `${diffInDays}d ago`;

        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const renderMedia = () => {
        if (!post?.imageVideoUrl) return null;

        const mediaHeight = height * 0.6;

        if (post.contentType === 'IMAGE') {
            return (
                <View style={[styles.mediaContainer, { height: mediaHeight }]}>
                    {imageLoading && (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color="#fff" />
                        </View>
                    )}
                    <Image
                        source={{ uri: post.imageVideoUrl }}
                        style={[styles.media, { height: mediaHeight }]}
                        resizeMode="cover"
                        onLoadStart={() => setImageLoading(true)}
                        onLoadEnd={() => setImageLoading(false)}
                        onError={() => setImageLoading(false)}
                    />
                </View>
            );
        } else if (post.contentType === 'VIDEO') {
            return (
                <View style={[styles.mediaContainer, { height: mediaHeight }]}>
                    <View style={[styles.videoContainer, { height: mediaHeight }]}>
                        {imageLoading && (
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator size="large" color="#fff" />
                            </View>
                        )}

                        <Video
                            ref={videoRef}
                            source={{ uri: post.imageVideoUrl }}
                            style={[styles.videoPlayer, { height: mediaHeight }]}
                            resizeMode="cover"
                            paused={isVideoPaused}
                            onLoadStart={() => {
                                setIsBuffering(true);
                                setImageLoading(true);
                            }}
                            onLoad={() => {
                                setIsBuffering(false);
                                setImageLoading(false);
                            }}
                            onError={(error) => {
                                console.log('Video error:', error);
                                setIsBuffering(false);
                                setImageLoading(false);
                            }}
                            onBuffer={({ isBuffering: buffering }) => {
                                setIsBuffering(buffering);
                            }}
                            repeat={true}
                            muted={false}
                        />

                        {!isVideoPaused && isBuffering && (
                            <View style={styles.bufferingOverlay}>
                                <ActivityIndicator size="large" color="#fff" />
                            </View>
                        )}

                        <TouchableOpacity
                            style={styles.videoOverlay}
                            onPress={toggleVideoPlayback}
                            activeOpacity={0.9}
                        >
                            {isVideoPaused && (
                                <View style={styles.playButton}>
                                    <Icon name="play" size={40} color="#fff" />
                                </View>
                            )}
                        </TouchableOpacity>

                        <View style={styles.mediaBadge}>
                            <Icon name="videocam" size={16} color="#fff" />
                            <Text style={styles.mediaBadgeText}>Video</Text>
                        </View>
                    </View>
                </View>
            );
        }
    };

    const renderComment = ({ item }) => (
        <View style={styles.commentItem}>
            <TouchableOpacity
                style={styles.commentHeader}
                onPress={() => handleUserPress(item.user)}
                activeOpacity={0.7}
            >
                <Image
                    source={{ uri: item.user.profileImage }}
                    style={styles.commentAvatar}
                />
                <View style={styles.commentUserInfo}>
                    <Text style={styles.commentUsername}>{item.user.username}</Text>
                    <Text style={styles.commentContent}>{item.content}</Text>
                    <View style={styles.commentMeta}>
                        <Text style={styles.commentTime}>{formatDate(item.createdAt)}</Text>
                        <Text style={styles.commentLikes}>{formatCount(item.likes)} likes</Text>
                        <Text style={styles.commentReply}>Reply</Text>
                    </View>
                </View>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.commentLikeButton}
                onPress={() => handleLikeComment(item.id)}
            >
                <Icon
                    name={item.isLiked ? "heart" : "heart-outline"}
                    size={16}
                    color={item.isLiked ? "#e74c3c" : "#666"}
                />
            </TouchableOpacity>

            {/* Replies */}
            {item.replies && item.replies.length > 0 && (
                <View style={styles.repliesContainer}>
                    {item.replies.map((reply) => (
                        <View key={reply.id} style={styles.replyItem}>
                            <TouchableOpacity
                                style={styles.replyHeader}
                                onPress={() => handleUserPress(reply.user)}
                                activeOpacity={0.7}
                            >
                                <Image
                                    source={{ uri: reply.user.profileImage }}
                                    style={styles.replyAvatar}
                                />
                                <View style={styles.replyUserInfo}>
                                    <Text style={styles.replyUsername}>{reply.user.username}</Text>
                                    <Text style={styles.replyContent}>{reply.content}</Text>
                                    <View style={styles.replyMeta}>
                                        <Text style={styles.replyTime}>{formatDate(reply.createdAt)}</Text>
                                        <Text style={styles.replyLikes}>{formatCount(reply.likes)} likes</Text>
                                    </View>
                                </View>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.replyLikeButton}
                                onPress={() => handleLikeComment(reply.id)}
                            >
                                <Icon
                                    name={reply.isLiked ? "heart" : "heart-outline"}
                                    size={14}
                                    color={reply.isLiked ? "#e74c3c" : "#666"}
                                />
                            </TouchableOpacity>
                        </View>
                    ))}
                </View>
            )}
        </View>
    );

    if (isLoading) {
        return (
            <View style={styles.loadingScreen}>
                <ActivityIndicator size="large" color="#3897f0" />
                <Text style={styles.loadingText}>Loading post...</Text>
            </View>
        );
    }

    if (!post) {
        return (
            <View style={styles.errorScreen}>
                <Icon name="alert-circle" size={64} color="#666" />
                <Text style={styles.errorText}>Post not found</Text>
                <TouchableOpacity
                    style={styles.retryButton}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.retryButtonText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Icon name="chevron-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Post</Text>
                <TouchableOpacity style={styles.moreButton}>
                    <Icon name="ellipsis-horizontal" size={24} color="#000" />
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView
                style={styles.content}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <Animated.ScrollView
                    ref={scrollViewRef}
                    style={styles.scrollView}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    {/* User Info */}
                    <View style={styles.userInfo}>
                        <TouchableOpacity
                            style={styles.userLeft}
                            onPress={() => handleUserPress(post.user)}
                            activeOpacity={0.7}
                        >
                            <Image
                                source={{ uri: post.user.profileImage }}
                                style={styles.userAvatar}
                            />
                            <View style={styles.userDetails}>
                                <View style={styles.usernameRow}>
                                    <Text style={styles.username}>{post.user.username}</Text>
                                    {post.user.isVerified && (
                                        <Icon name="checkmark-circle" size={16} color="#3897f0" />
                                    )}
                                </View>
                                {post.location && (
                                    <Text style={styles.location}>{post.location}</Text>
                                )}
                            </View>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.followButton}>
                            <Text style={styles.followButtonText}>Follow</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Media */}
                    {renderMedia()}

                    {/* Actions */}
                    <View style={styles.actionsContainer}>
                        <View style={styles.leftActions}>
                            <TouchableOpacity
                                style={styles.actionButton}
                                onPress={handleLike}
                            >
                                <Icon
                                    name={liked ? "heart" : "heart-outline"}
                                    size={28}
                                    color={liked ? "#e74c3c" : "#000"}
                                />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.actionButton}>
                                <Icon name="chatbubble-outline" size={26} color="#000" />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
                                <Icon name="paper-plane-outline" size={26} color="#000" />
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity style={styles.actionButton} onPress={handleSave}>
                            <Icon
                                name={saved ? "bookmark" : "bookmark-outline"}
                                size={26}
                                color="#000"
                            />
                        </TouchableOpacity>
                    </View>

                    {/* Likes */}
                    <View style={styles.likesSection}>
                        <Text style={styles.likesCount}>{formatCount(likeCount)} likes</Text>
                        <Text style={styles.postTime}>{formatDate(post.createdAt)}</Text>
                    </View>

                    {/* Caption */}
                    <View style={styles.captionSection}>
                        <Text style={styles.caption}>
                            <Text style={styles.captionUsername}>{post.user.username} </Text>
                            {post.caption}
                        </Text>
                    </View>

                    {/* Comments Header */}
                    <View style={styles.commentsHeader}>
                        <Text style={styles.commentsTitle}>
                            Comments • {formatCount(comments.length)}
                        </Text>
                    </View>

                    {/* Comments List */}
                    <FlatList
                        data={comments}
                        renderItem={renderComment}
                        keyExtractor={item => item.id}
                        scrollEnabled={false}
                        style={styles.commentsList}
                    />
                </Animated.ScrollView>

                {/* Comment Input */}
                <View style={styles.commentInputContainer}>
                    <Image
                        source={{ uri: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&h=400&fit=crop&crop=face' }}
                        style={styles.currentUserAvatar}
                    />
                    <TextInput
                        style={styles.commentInput}
                        placeholder="Add a comment..."
                        value={comment}
                        onChangeText={setComment}
                        multiline
                    />
                    <TouchableOpacity
                        style={[styles.postButton, !comment.trim() && styles.postButtonDisabled]}
                        onPress={handleCommentSubmit}
                        disabled={!comment.trim()}
                    >
                        <Text style={[styles.postButtonText, !comment.trim() && styles.postButtonTextDisabled]}>
                            Post
                        </Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#dbdbdb',
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#000',
    },
    moreButton: {
        padding: 4,
    },
    content: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 80,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
    },
    userLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    userAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 12,
    },
    userDetails: {
        flex: 1,
    },
    usernameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    username: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
    },
    location: {
        fontSize: 14,
        color: '#666',
        marginTop: 2,
    },
    followButton: {
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 6,
        backgroundColor: '#3897f0',
    },
    followButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    mediaContainer: {
        width: '100%',
        backgroundColor: '#000',
    },
    media: {
        width: '100%',
    },
    videoContainer: {
        position: 'relative',
        width: '100%',
        backgroundColor: '#000',
    },
    videoPlayer: {
        width: '100%',
    },
    loadingContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    videoOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
    },
    playButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    bufferingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    mediaBadge: {
        position: 'absolute',
        top: 12,
        right: 12,
        backgroundColor: 'rgba(0,0,0,0.7)',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    mediaBadgeText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    actionsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    },
    leftActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    actionButton: {
        padding: 4,
    },
    likesSection: {
        paddingHorizontal: 16,
        marginBottom: 8,
    },
    likesCount: {
        fontSize: 16,
        fontWeight: '700',
        color: '#000',
        marginBottom: 4,
    },
    postTime: {
        fontSize: 14,
        color: '#666',
        textTransform: 'uppercase',
    },
    captionSection: {
        paddingHorizontal: 16,
        marginBottom: 16,
    },
    caption: {
        fontSize: 15,
        lineHeight: 20,
        color: '#000',
    },
    captionUsername: {
        fontWeight: '700',
    },
    commentsHeader: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: '#dbdbdb',
    },
    commentsTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#000',
    },
    commentsList: {
        flex: 1,
    },
    commentItem: {
        flexDirection: 'row',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f8f8f8',
    },
    commentHeader: {
        flex: 1,
        flexDirection: 'row',
    },
    commentAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        marginRight: 12,
    },
    commentUserInfo: {
        flex: 1,
    },
    commentUsername: {
        fontSize: 14,
        fontWeight: '600',
        color: '#000',
        marginBottom: 4,
    },
    commentContent: {
        fontSize: 14,
        color: '#000',
        lineHeight: 18,
        marginBottom: 6,
    },
    commentMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    commentTime: {
        fontSize: 12,
        color: '#666',
    },
    commentLikes: {
        fontSize: 12,
        color: '#666',
    },
    commentReply: {
        fontSize: 12,
        color: '#666',
        fontWeight: '600',
    },
    commentLikeButton: {
        padding: 4,
        alignSelf: 'flex-start',
    },
    repliesContainer: {
        marginLeft: 44,
        marginTop: 12,
    },
    replyItem: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    replyHeader: {
        flex: 1,
        flexDirection: 'row',
    },
    replyAvatar: {
        width: 28,
        height: 28,
        borderRadius: 14,
        marginRight: 12,
    },
    replyUserInfo: {
        flex: 1,
    },
    replyUsername: {
        fontSize: 13,
        fontWeight: '600',
        color: '#000',
        marginBottom: 2,
    },
    replyContent: {
        fontSize: 13,
        color: '#000',
        lineHeight: 16,
        marginBottom: 4,
    },
    replyMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    replyTime: {
        fontSize: 11,
        color: '#666',
    },
    replyLikes: {
        fontSize: 11,
        color: '#666',
    },
    replyLikeButton: {
        padding: 4,
        alignSelf: 'flex-start',
    },
    commentInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#dbdbdb',
        backgroundColor: '#fff',
    },
    currentUserAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        marginRight: 12,
    },
    commentInput: {
        flex: 1,
        backgroundColor: '#f8f8f8',
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 8,
        fontSize: 14,
        maxHeight: 80,
    },
    postButton: {
        marginLeft: 12,
        paddingHorizontal: 16,
    },
    postButtonDisabled: {
        opacity: 0.5,
    },
    postButtonText: {
        color: '#3897f0',
        fontSize: 14,
        fontWeight: '600',
    },
    postButtonTextDisabled: {
        color: '#666',
    },
    loadingScreen: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#666',
    },
    errorScreen: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 20,
    },
    errorText: {
        fontSize: 18,
        color: '#666',
        marginTop: 16,
        marginBottom: 24,
    },
    retryButton: {
        backgroundColor: '#3897f0',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    retryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default PostDetail;